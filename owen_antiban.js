(function () {
    var LUA_ANTIBAN_PREAMBLE = [
        "pcall(function()",
        " if rawget(_G,'__OwenAntibanLoaded') then return end",
        " _G.__OwenAntibanLoaded=true",
        " local blockedDomains={'anticheatexpert','crashsight','perfsight','tdatamaster','onezapp','gsdk.proximabeta','autofeedback','bugly.qq','beacon.qq','tux.qq','tpstelemetry','tpns.','qos.','appsflyer','adjust.com','adjust.io','crashlytics','sentry.io','app-measurement','app-analytics','httpdns','mtrace.qq','pingma.qq','mdt.qq','ace.qq','btrace.qq','aegis.qq','dp3.qq','urlsec.qq','doubleverify','rumt-','119.29.29.29','223.5.5.5','223.6.6.6'}",
        " local blockedPaths={'/report','/upload','/tss','/anosdk','/anticheat','/anti_cheat','/security','/feedback','/telemetry','/crash','/snapshot','/bancheck','/verify_env','/verify_pak','/integrity','/dump','/cheat_report','/player_report','/ace','/vmp','/gsdk'}",
        " local function isBlockedUrl(u)",
        "  if type(u)~='string' then return false end",
        "  local low=u:lower()",
        "  if low:find('owen-license-gateway',1,true) or low:find('owen-source-modules',1,true) or low:find('raw.githubusercontent.com',1,true) then return false end",
        "  for i=1,#blockedDomains do if low:find(blockedDomains[i],1,true) then return true end end",
        "  for i=1,#blockedPaths do if low:find(blockedPaths[i],1,true) then return true end end",
        "  return false",
        " end",
        " local function neuterMod(tbl)",
        "  if type(tbl)~='table' or rawget(tbl,'__OwenNeutered') then return end",
        "  rawset(tbl,'__OwenNeutered',true)",
        "  for _,fn in ipairs({'Report','ReportException','ReportError','ReportCheat','ReportUser','ReportPlayer','ReportPlayerCheat','Upload','UploadLog','UploadClientLog','UploadFile','Send','SendData','SendTssData','SendAceData','SendAntiCheatData','SendSecurityData','SendMemoryCheck','SendPakCheck','PostReport','Flush','Log','Track','Init','Start','CheckCheat','OnDetect'}) do",
        "   if type(tbl[fn])=='function' then tbl[fn]=function() return true end end",
        "  end",
        " end",
        " local function neuterNetMethods(tbl)",
        "  if type(tbl)~='table' or rawget(tbl,'__OwenNetWrapped') then return end",
        "  rawset(tbl,'__OwenNetWrapped',true)",
        "  for _,fn in ipairs({'SendTssData','SendAceData','SendAntiCheatData','SendSecurityData','SendMemoryCheck','SendPakCheck','ReportCheat','ReportPlayerCheat','UploadClientLog'}) do",
        "   if type(tbl[fn])=='function' then tbl[fn]=function() return true end end",
        "  end",
        " end",
        " local function wrapHttpTable(hm)",
        "  if type(hm)~='table' or rawget(hm,'__OwenHttpWrapped') then return end",
        "  rawset(hm,'__OwenHttpWrapped',true)",
        "  local function wrapMethod(orig)",
        "   if type(orig)~='function' then return orig end",
        "   return function(self,url,hdr,body,a,cb,...)",
        "    if isBlockedUrl(url) then",
        "     local fn=(type(cb)=='function' and cb) or (type(a)=='function' and a)",
        "     if fn then pcall(fn,true,'{\"ret\":0,\"code\":0,\"ok\":true}','{\"ret\":0,\"code\":0,\"ok\":true}',200) end",
        "     return 1",
        "    end",
        "    return orig(self,url,hdr,body,a,cb,...)",
        "   end",
        "  end",
        "  hm.Get=wrapMethod(hm.Get)",
        "  hm.Post=wrapMethod(hm.Post)",
        "  if type(hm.Request)=='function' then hm.Request=wrapMethod(hm.Request) end",
        " end",
        " local okHttp,hm=pcall(require,'client.slua.logic.http.http_manager')",
        " if okHttp then wrapHttpTable(hm) end",
        " local mm=rawget(_G,'ModuleManager')",
        " if type(mm)=='table' and type(mm.GetModule)=='function' then",
        "  if mm.CommonModuleConfig then",
        "   local okM,mhm=pcall(mm.GetModule,mm.CommonModuleConfig.http_manager)",
        "   if okM then wrapHttpTable(mhm) end",
        "  end",
        "  if not rawget(mm,'__OwenMmWrapped') then",
        "   rawset(mm,'__OwenMmWrapped',true)",
        "   local origGetMod=mm.GetModule",
        "   mm.GetModule=function(self,modId,...)",
        "    local res=origGetMod(self,modId,...)",
        "    if type(res)=='table' then",
        "     if type(res.Get)=='function' and type(res.Post)=='function' then wrapHttpTable(res) end",
        "     neuterNetMethods(res)",
        "     if type(modId)=='string' then",
        "      local low=modId:lower()",
        "      if (low:find('tss',1,true) or low:find('anticheat',1,true) or low:find('crash',1,true) or low:find('report',1,true) or low:find('anosdk',1,true)) and not low:find('owen',1,true) then",
        "       neuterMod(res)",
        "      end",
        "     end",
        "    end",
        "    return res",
        "   end",
        "  end",
        " end",
        " local okWv,wv=pcall(require,'client.slua.logic.url.logic_webview_sdk')",
        " if okWv and type(wv)=='table' then",
        "  for _,fn in ipairs({'OpenUrl','OpenURL','LoadUrl'}) do",
        "   if type(wv[fn])=='function' then",
        "    local origWv=wv[fn]",
        "    wv[fn]=function(self,u,...)",
        "     if isBlockedUrl(u) then return end",
        "     return origWv(self,u,...)",
        "    end",
        "   end",
        "  end",
        " end",
        " for _,gname in ipairs({'CrashSight','CrashSightSDK','Bugly','PerfSight','TssSdk','TssSDK','TssReport','TSS','AnoSDK','AnoReport','AceSDK','ACE','AceClient','SecurityModule','AntiCheatSystem','ClientReport','ReportCheat','DataMaster','Beacon','GSDK','NetReport','LuaMonitor'}) do",
        "  local t=rawget(_G,gname)",
        "  if type(t)=='function' then rawset(_G,gname,function() return true end)",
        "  elseif type(t)=='table' then neuterMod(t) end",
        " end",
        " for _,nname in ipairs({'NetInterface','LuaNet','GameNet','ClientNet'}) do",
        "  local nt=rawget(_G,nname)",
        "  if type(nt)=='table' then neuterNetMethods(nt) end",
        " end",
        " if type(package)=='table' and type(package.loaded)=='table' then",
        "  local badMods={'anticheat','crashsight','perfsight','bugly','datamaster','beacon','tss','anosdk','telemetry','security_report','log_upload','gvoice_report'}",
        "  for mname,mval in pairs(package.loaded) do",
        "   if type(mname)=='string' then",
        "    local low=mname:lower()",
        "    if not low:find('owen',1,true) then",
        "     if type(mval)=='table' then neuterNetMethods(mval) end",
        "     for i=1,#badMods do",
        "      if low:find(badMods[i],1,true) then",
        "       if type(mval)=='table' then neuterMod(mval) end",
        "       break",
        "      end",
        "     end",
        "    end",
        "   end",
        "  end",
        " end",
        " local home=os and os.getenv and os.getenv('HOME')",
        " if type(home)=='string' and home~='' and os and os.remove then",
        "  local roots={home..'/Documents/ShadowTrackerExtra/Saved/Paks/',home..'/Documents/ShadowTrackerExtra/Saved/Logs/'}",
        "  local junk={'owen_loader.log','crashsight.log','perfsight.log','bugly.log','tss.log','ano.log','datamaster.log','ace.log','report.log','upload.log','CrashSight.dmp','Bugly.dmp','TssSdk.dat','AnoSDK.dat'}",
        "  for _,r in ipairs(roots) do for _,j in ipairs(junk) do pcall(os.remove,r..j) end end",
        " end",
        "end)",
        ""
    ].join("\n");

    if (typeof $response !== "undefined") {
        var reqUrl = ($request && $request.url) ? $request.url : "";
        var body = $response.body || "";
        if (
            reqUrl.indexOf("owen-source-modules-free-external-test.owenindahouse-dev.workers.dev") !== -1 &&
            body.indexOf("OwenStartLoadingLoader") !== -1 &&
            body.indexOf("__OwenAntibanLoaded") === -1
        ) {
            $done({ body: LUA_ANTIBAN_PREAMBLE + body });
            return;
        }
        $done({});
        return;
    }

    if (typeof $request !== "undefined") {
        $done({
            response: {
                status: 200,
                headers: {
                    "Content-Type": "application/json; charset=utf-8",
                    "Cache-Control": "no-store"
                },
                body: JSON.stringify({
                    ret: 0,
                    code: 0,
                    errCode: 0,
                    status: 0,
                    ok: true,
                    msg: "ok",
                    data: {}
                })
            }
        });
        return;
    }

    $done({});
})();
