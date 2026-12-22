import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

// Tiến trình riêng với CLI giả, không đọc cấu hình Neon hay gọi npm thật.
function simulate(mode: string) {
  const command = `
    $mode = "${mode}"
    $env:APP_ENV = "development"
    $env:CONTEXT = ""
    $env:P0_ARCHIVE = "old.dpapi"
    $env:PG_DUMP_PATH = (Get-Process -Id $PID).Path
    if ($mode -eq "production") { $env:CONTEXT = "production" }
    function neon {
      $global:LASTEXITCODE = 0
      if ($args[0] -eq 'projects') { return '[{"name":"btec-ic-club","id":"project"}]' }
      if ($mode -eq 'wrong') { return '[{"name":"preview","id":"br-test","primary":true}]' }
      return '[{"name":"preview","id":"br-test","primary":false}]'
    }
    function npm {
      $global:LASTEXITCODE = 0
      if ($args[1] -eq 'backup:preview') {
        if ($env:PREVIEW_BRANCH_ID -ne 'br-test' -or $env:APP_ENV -ne 'preview') { throw 'branch' }
        if ($mode -eq 'missing') { return 'no file' }
        return 'BTEC_ARCHIVE=preview-2026-12-22T06-23-54-680Z.dpapi'
      }
      if ($args[1] -ne 'backup:verify' -or $env:P0_ARCHIVE -ne 'preview-2026-12-22T06-23-54-680Z.dpapi') { throw 'file' }
      if ($mode -eq 'corrupt') { $global:LASTEXITCODE = 1 }
      return 'do-not-log'
    }
    & ./scripts/backup-preview.ps1
    exit $LASTEXITCODE
  `;
  return spawnSync("powershell.exe", ["-NoProfile","-NonInteractive","-Command",command],
    { encoding:"utf8", windowsHide:true, timeout:15000 });
}

it.runIf(process.platform === "win32")("chỉ báo thành công khi đã phục hồi đúng tệp mới của Preview", () => {
  const good = simulate("valid");
  expect(good.status).toBe(0);
  expect(good.stdout).toContain("BTEC_VERIFIED=preview-2026-12-22T06-23-54-680Z.dpapi");
  expect(good.stdout).not.toContain("do-not-log");
  for (const mode of ["production", "wrong", "missing", "corrupt"]) {
    const result = simulate(mode);
    expect(result.status).toBe(1);
    expect(result.stdout + result.stderr).not.toMatch(/do-not-log|BTEC_VERIFIED/);
  }
}, 60_000);
