$path = "C:\proyectos\riftbound app\src\lib\demo\store.ts"
$content = Get-Content $path -Raw

$setMap = @{
    "leg_riven" = "set_rad"; "leg_kaisa" = "set_ogn"; "leg_kennen" = "set_ven";
    "leg_master_yi_bladesman" = "set_ogn"; "leg_rengar" = "set_ven";
    "leg_reksai" = "set_unl"; "leg_vex" = "set_unl"; "leg_jayce" = "set_ven";
    "leg_irelia" = "set_sfd"; "leg_akali" = "set_ven"; "leg_leblanc" = "set_unl";
    "leg_lillia" = "set_unl"; "leg_viktor" = "set_rad"; "leg_azir" = "set_sfd";
    "leg_evelynn" = "set_rad"; "leg_khazix" = "set_unl"; "leg_mordekaiser" = "set_rad";
    "leg_diana" = "set_unl"; "leg_ornn" = "set_sfd"; "leg_orianna" = "set_rad";
    "leg_nasus" = "set_ven"; "leg_ekko" = "set_rad"; "leg_sett" = "set_rad";
    "leg_seraphine" = "set_rad"; "leg_fiora" = "set_sfd"; "leg_volibear" = "set_ogn";
    "leg_jarvan_iv" = "set_rad"; "leg_ziggs" = "set_rad"; "leg_ezreal" = "set_sfd";
    "leg_pyke" = "set_unl"; "leg_teemo" = "set_ogn"; "leg_master_yi_master" = "set_unl";
    "leg_ksante" = "set_rad"; "leg_jhin" = "set_unl"; "leg_ivern" = "set_unl";
    "leg_vi" = "set_unl"; "leg_draven" = "set_sfd"; "leg_lucian" = "set_sfd";
    "leg_mel" = "set_ven"; "leg_leona" = "set_ogn"; "leg_zed" = "set_ven";
    "leg_renekton" = "set_ven"; "leg_poppy" = "set_ogn"; "leg_rumble" = "set_sfd";
    "leg_shen" = "set_ven"; "leg_ambessa" = "set_ven"; "leg_darius" = "set_ogn";
    "leg_yasuo" = "set_ogn"; "leg_miss_fortune" = "set_ogn"; "leg_annie" = "set_ogn";
    "leg_lee_sin" = "set_ogn"; "leg_ahri" = "set_rad"; "leg_jax" = "set_sfd";
    "leg_jinx" = "set_ogn"; "leg_lux" = "set_ogn"; "leg_sivir" = "set_ogn";
    "leg_garen" = "set_ogn"; "leg_renata_glasc" = "set_sfd"
}

foreach ($code in $setMap.Keys) {
    $setId = $setMap[$code]
    # Buscar la línea con este código y reemplazar set_focus_id: null
    $search = "code: " + [char]34 + $code + [char]34
    $content = $content -replace ("code: " + [char]34 + $code + [char]34 + ".*set_focus_id: null"), ("code: " + [char]34 + $code + [char]34 + ", set_focus_id: " + [char]34 + $setId + [char]34)
}

Set-Content $path $content -Encoding utf8
Write-Output "Listo - set_focus_id asignados a todas las leyendas"
