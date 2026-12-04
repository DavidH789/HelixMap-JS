
(function(){
  function wire(inputId,nameId,statusId){
    const inp=document.getElementById(inputId), name=document.getElementById(nameId);
    if(!inp)return;
    inp.addEventListener("change",function(e){
      const f=e.target.files&&e.target.files[0];
      if(name) name.textContent=f?hx("Вибрано: "+f.name+" · "+f.size.toLocaleString()+" байт","Selected: "+f.name+" · "+f.size.toLocaleString()+" bytes"):hx("Файл не вибрано","No file selected");
      const s=statusId&&document.getElementById(statusId);
      if(s&&f)s.textContent=hx("Файл доступний на пристрої для обробки.","File available locally for processing.");
      // Feed v10 variables if those controls exist.
      if(inputId==="v10PanelFile" && typeof V10_PANEL_FILE!=="undefined") V10_PANEL_FILE=f||null;
      if(inputId==="v10VcfFile" && typeof V10_VCF_FILE!=="undefined") V10_VCF_FILE=f||null;
    },{passive:true});
  }
  wire("v10PanelFile","v10PanelName","v10Status");
  wire("v10VcfFile","v10VcfName","v10Status");
  wire("v13PanelFile","v13PanelName","v13FileStatus");
  wire("v13VcfFile","v13VcfName","v13FileStatus");
})();
