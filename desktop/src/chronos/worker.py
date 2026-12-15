"""CHRONOS EXP-003B.4 reconstructed buffered validation worker."""

from __future__ import annotations

import argparse
import csv
import json
import math
import platform
import sys
import time
from datetime import datetime, timezone
from pathlib import Path


EXPERIMENT_ID = "CHRONOS-EXP-003B.4-RECONSTRUCTED"
SEQUENCE_LENGTH = 2_000_000
BLOCK_SIZE = 50_000
N_BLOCKS = SEQUENCE_LENGTH // BLOCK_SIZE
PLOIDY = 2
SAMPLE_SIZE = 15
RECOMBINATION_RATE = 1e-8
MUTATION_RATE = 1.25e-8
ANCESTRAL_NE, SOURCE_NE, ADMIXED_NE = 5000, 1000, 1000
SPLIT_TIME, ADMIXTURE_TIME, HISTORICAL_SAMPLE_TIME = 400, 50, 51
SCENARIOS = {"30_70": 0.30, "50_50": 0.50, "80_20": 0.80}
N_REPLICATES = 10
BASE_SEED = 450000
BOOTSTRAP_SEED = 450003
N_BOOTSTRAP = 10_000

TEST_BLOCKS = list(range(0, N_BLOCKS, 5))
BUFFER_BLOCKS = sorted(
    {
        neighbor
        for test_block in TEST_BLOCKS
        for neighbor in (test_block - 1, test_block + 1)
        if 0 <= neighbor < N_BLOCKS
    }
)
TRAIN_BLOCKS = [
    block
    for block in range(N_BLOCKS)
    if block not in TEST_BLOCKS and block not in BUFFER_BLOCKS
]


def emit(event: str, **data) -> None:
    print(json.dumps({"event": event, **data}, ensure_ascii=False), flush=True)


def make_demography(msprime, p_a: float):
    demography = msprime.Demography()
    demography.add_population(name="ANC", initial_size=ANCESTRAL_NE)
    demography.add_population(name="A", initial_size=SOURCE_NE)
    demography.add_population(name="B", initial_size=SOURCE_NE)
    demography.add_population(name="C", initial_size=ADMIXED_NE)
    demography.add_admixture(
        time=ADMIXTURE_TIME,
        derived="C",
        ancestral=["A", "B"],
        proportions=[p_a, 1 - p_a],
    )
    demography.add_population_split(
        time=SPLIT_TIME, derived=["A", "B"], ancestral="ANC"
    )
    demography.sort_events()
    return demography


def simulate_replicate(msprime, p_a: float, seed: int, save_tree: Path | None):
    demography = make_demography(msprime, p_a)
    samples = [
        msprime.SampleSet(SAMPLE_SIZE, population="A", time=0),
        msprime.SampleSet(SAMPLE_SIZE, population="B", time=0),
        msprime.SampleSet(SAMPLE_SIZE, population="C", time=0),
        msprime.SampleSet(SAMPLE_SIZE, population="A", time=HISTORICAL_SAMPLE_TIME),
        msprime.SampleSet(SAMPLE_SIZE, population="B", time=HISTORICAL_SAMPLE_TIME),
    ]
    ancestry = msprime.sim_ancestry(
        samples=samples,
        demography=demography,
        sequence_length=SEQUENCE_LENGTH,
        recombination_rate=RECOMBINATION_RATE,
        ploidy=PLOIDY,
        random_seed=int(seed),
    )
    ts = msprime.sim_mutations(
        ancestry,
        rate=MUTATION_RATE,
        model=msprime.BinaryMutationModel(),
        random_seed=int(seed) + 1,
    )
    if save_tree is not None:
        ts.dump(str(save_tree))
    return ts, demography


def sample_columns(ts, demography, population: str, sample_time: int):
    population_id = demography[population].id
    return [
        column
        for column, node_id in enumerate(ts.samples())
        if ts.node(node_id).population == population_id
        and math.isclose(ts.node(node_id).time, sample_time)
    ]


def frequency_rows(ts, columns, np):
    rows, positions = [], []
    for variant in ts.variants():
        if len(variant.alleles) != 2:
            continue
        rows.append([float(np.mean(variant.genotypes[idx])) for idx in columns])
        positions.append(float(variant.site.position))
    return np.asarray(rows, dtype=float), np.asarray(positions, dtype=float)


def buffered_validation(ts, demography, np):
    groups = [
        sample_columns(ts, demography, "A", 0),
        sample_columns(ts, demography, "B", 0),
        sample_columns(ts, demography, "C", 0),
        sample_columns(ts, demography, "A", HISTORICAL_SAMPLE_TIME),
        sample_columns(ts, demography, "B", HISTORICAL_SAMPLE_TIME),
    ]
    expected = SAMPLE_SIZE * PLOIDY
    if not all(len(group) == expected for group in groups):
        raise ValueError("Unexpected present-day or historical sample count")

    matrix, positions = frequency_rows(ts, groups, np)
    if len(positions) == 0:
        raise ValueError("No biallelic sites in this replicate")

    blocks = np.minimum((positions // BLOCK_SIZE).astype(int), N_BLOCKS - 1)
    train = np.isin(blocks, TRAIN_BLOCKS)
    test = np.isin(blocks, TEST_BLOCKS)
    buffer = np.isin(blocks, BUFFER_BLOCKS)
    if train.sum() < 2 or test.sum() < 2:
        raise ValueError("Too few biallelic sites in train or test blocks")

    result = {}
    for model, col_a, col_b in (("current", 0, 1), ("historical", 3, 4)):
        p_a, p_b, p_c = matrix[train, col_a], matrix[train, col_b], matrix[train, 2]
        delta = p_a - p_b
        informative = np.abs(delta) > 1e-12
        if not informative.any():
            raise ValueError(f"No informative training sites for {model}")
        # Keep alpha unconstrained, as specified in the CHRONOS dossier.
        alpha = float(
            np.dot(delta[informative], (p_c - p_b)[informative])
            / np.dot(delta[informative], delta[informative])
        )
        residual = matrix[test, 2] - (
            alpha * matrix[test, col_a] + (1 - alpha) * matrix[test, col_b]
        )
        result[f"alpha_{model}"] = alpha
        result[f"heldout_rmse_{model}"] = float(np.sqrt(np.mean(residual**2)))
        result[f"heldout_mae_{model}"] = float(np.mean(np.abs(residual)))
        result[f"informative_train_sites_{model}"] = int(informative.sum())

    result.update(
        training_sites=int(train.sum()),
        buffer_sites=int(buffer.sum()),
        heldout_sites=int(test.sum()),
        training_blocks=len(TRAIN_BLOCKS),
        buffer_blocks=len(BUFFER_BLOCKS),
        heldout_blocks=len(TEST_BLOCKS),
    )
    return result


def write_csv(path: Path, rows: list[dict]) -> None:
    if not rows:
        return
    with path.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def run_analysis(rows: list[dict], np):
    rng = np.random.default_rng(BOOTSTRAP_SEED)
    summaries, scenario_values = [], []
    for scenario in sorted(SCENARIOS):
        group = [row for row in rows if row["scenario"] == scenario]
        values = np.asarray(
            [row["heldout_rmse_historical"] - row["heldout_rmse_current"] for row in group],
            dtype=float,
        )
        draws = rng.choice(values, size=(N_BOOTSTRAP, len(values)), replace=True).mean(axis=1)
        scenario_values.append(values)
        summaries.append(
            {
                "scenario": scenario,
                "n": len(values),
                "mean_delta_RMSE": float(values.mean()),
                "CI_low": float(np.quantile(draws, 0.025)),
                "CI_high": float(np.quantile(draws, 0.975)),
                "historical_wins": int((values < 0).sum()),
                "current_wins": int((values > 0).sum()),
                "out_of_range_current": sum(
                    row["alpha_current"] < 0 or row["alpha_current"] > 1 for row in group
                ),
                "out_of_range_historical": sum(
                    row["alpha_historical"] < 0 or row["alpha_historical"] > 1 for row in group
                ),
            }
        )

    overall_draws = np.mean(
        np.stack(
            [
                rng.choice(values, size=(N_BOOTSTRAP, len(values)), replace=True).mean(axis=1)
                for values in scenario_values
            ]
        ),
        axis=0,
    )
    overall_mean = float(np.mean([values.mean() for values in scenario_values]))
    return summaries, {
        "mean_historical_minus_current_RMSE": overall_mean,
        "bootstrap_95_CI": [
            float(np.quantile(overall_draws, 0.025)),
            float(np.quantile(overall_draws, 0.975)),
        ],
    }


def run(args):
    try:
        import msprime
        import numpy as np
        import tskit
    except Exception as error:
        emit("error", message=f"CHRONOS engine dependency error: {error}")
        return 2

    if (len(TRAIN_BLOCKS), len(BUFFER_BLOCKS), len(TEST_BLOCKS)) != (17, 15, 8):
        emit("error", message="Internal buffered block layout does not match 17/15/8")
        return 2

    parent_dir = Path(args.output_dir)
    parent_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    output_dir = parent_dir / f"CHRONOS_EXP003B4_{args.mode}_{stamp}"
    suffix = 1
    while output_dir.exists():
        output_dir = parent_dir / f"CHRONOS_EXP003B4_{args.mode}_{stamp}_{suffix}"
        suffix += 1
    output_dir.mkdir()
    scenarios = list(SCENARIOS.items()) if args.mode == "full" else [("30_70", 0.30)]
    replicates = N_REPLICATES if args.mode == "full" else 1
    base_seed = BASE_SEED if args.mode == "full" else 459999
    rows, total = [], len(scenarios) * replicates
    started = time.time()

    emit(
        "started",
        experiment_id=EXPERIMENT_ID,
        mode=args.mode,
        total=total,
        training_blocks=TRAIN_BLOCKS,
        buffer_blocks=BUFFER_BLOCKS,
        heldout_blocks=TEST_BLOCKS,
    )
    completed = 0
    for scenario_index, (scenario, p_a) in enumerate(scenarios):
        for replicate in range(replicates):
            seed = base_seed + scenario_index * 1000 + replicate * 2
            tree_path = output_dir / f"{scenario}_rep{replicate + 1:02d}.trees" if args.save_trees and args.mode == "full" else None
            ts, demography = simulate_replicate(msprime, p_a, seed, tree_path)
            metrics = buffered_validation(ts, demography, np)
            row = {
                "experiment_id": EXPERIMENT_ID,
                "scenario": scenario,
                "replicate": replicate + 1,
                "true_A": p_a,
                "seed": seed,
                **metrics,
                "error_current": metrics["alpha_current"] - p_a,
                "error_historical": metrics["alpha_historical"] - p_a,
            }
            rows.append(row)
            completed += 1
            emit(
                "progress",
                completed=completed,
                total=total,
                scenario=scenario,
                replicate=replicate + 1,
                alpha_current=metrics["alpha_current"],
                alpha_historical=metrics["alpha_historical"],
                heldout_rmse_current=metrics["heldout_rmse_current"],
                heldout_rmse_historical=metrics["heldout_rmse_historical"],
            )

    if args.mode == "full":
        replicate_name = "EXP003B4_buffered_replicates_RECONSTRUCTED.csv"
        summary_name = "EXP003B4_buffered_summary_RECONSTRUCTED.csv"
    else:
        replicate_name = "EXP003B4_buffered_pilot_RECONSTRUCTED.csv"
        summary_name = None
    write_csv(output_dir / replicate_name, rows)

    manifest = {
        "experiment_id": EXPERIMENT_ID,
        "provenance": "New reconstructed run; not historical original outputs.",
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "mode": args.mode,
        "parameters": {
            "sequence_length": SEQUENCE_LENGTH,
            "block_size": BLOCK_SIZE,
            "training_blocks": TRAIN_BLOCKS,
            "buffer_blocks": BUFFER_BLOCKS,
            "heldout_blocks": TEST_BLOCKS,
            "sample_size_per_population_per_time": SAMPLE_SIZE,
            "ploidy": PLOIDY,
            "recombination_rate": RECOMBINATION_RATE,
            "mutation_rate": MUTATION_RATE,
            "ancestral_Ne": ANCESTRAL_NE,
            "source_Ne": SOURCE_NE,
            "admixed_Ne": ADMIXED_NE,
            "split_time": SPLIT_TIME,
            "admixture_time": ADMIXTURE_TIME,
            "historical_sample_time": HISTORICAL_SAMPLE_TIME,
            "base_seed": base_seed,
            "bootstrap_seed": BOOTSTRAP_SEED,
            "bootstrap_replicates": N_BOOTSTRAP,
        },
        "software": {
            "python": platform.python_version(),
            "msprime": msprime.__version__,
            "tskit": tskit.__version__,
            "numpy": np.__version__,
        },
        "replicate_file": replicate_name,
        "summary_file": summary_name,
        "tree_sequences_saved": bool(args.save_trees and args.mode == "full"),
        "elapsed_seconds": round(time.time() - started, 3),
    }
    if args.mode == "full":
        summaries, overall = run_analysis(rows, np)
        write_csv(output_dir / summary_name, summaries)
        manifest["overall_summary"] = overall
    (output_dir / "run_manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    emit(
        "finished",
        output_dir=str(output_dir),
        replicate_file=replicate_name,
        summary_file=summary_name,
        elapsed_seconds=manifest["elapsed_seconds"],
        overall_summary=manifest.get("overall_summary"),
    )
    return 0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("pilot", "full"), required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--save-trees", action="store_true")
    args = parser.parse_args()
    raise SystemExit(run(args))


if __name__ == "__main__":
    main()
