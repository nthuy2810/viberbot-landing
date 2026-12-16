"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/assistant/copy-button";

const WIN_CMD = `Import-Certificate -FilePath .\\ViberVN-signing.cer -CertStoreLocation Cert:\\LocalMachine\\TrustedPeople`;
const MAC_XATTR_CMD = `xattr -dr com.apple.quarantine "/Applications/ViberVN Bot.app"`;
const MAC_SIGN_CMD = `codesign --force --deep --sign - "/Applications/ViberVN Bot.app"`;
const LINUX_CMD = `chmod +x VibervnbotBundled-*-linux-x86_64.AppImage
./VibervnbotBundled-*-linux-x86_64.AppImage`;

function CommandBox({
  label,
  command,
}: {
  label: string;
  command: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#070a0f]">
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-3.5 py-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8b95a7]">
          {label}
        </span>
        <CopyButton text={command} ariaLabel={`Sao chép lệnh ${label}`} />
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed text-emerald-200">
        <code>{command}</code>
      </pre>
    </div>
  );
}

export function InstallTabs() {
  return (
    <Tabs defaultValue="windows" className="w-full">
      <TabsList className="mx-auto mb-4 h-10 w-full max-w-md rounded-full border border-white/[0.08] bg-[#121620] p-1">
        <TabsTrigger value="windows" className="flex-1 rounded-full">
          Windows
        </TabsTrigger>
        <TabsTrigger value="macos" className="flex-1 rounded-full">
          macOS
        </TabsTrigger>
        <TabsTrigger value="linux" className="flex-1 rounded-full">
          Linux
        </TabsTrigger>
      </TabsList>

      <TabsContent value="windows">
        <Card className="surface-card rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              Windows 11 22H2+ (Không cần cài Python)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#8b95a7]">
            <p>
              Tải chứng chỉ và file{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .msix
              </code>{" "}
              (hoặc trình cài NSIS). Tin cậy chứng chỉ{" "}
              <strong className="text-[#f4f7fb]">một lần</strong> trong PowerShell chạy bằng quyền
              Administrator:
            </p>
            <CommandBox label="PowerShell (Admin)" command={WIN_CMD} />
            <p>
              Rồi mở file{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .msix
              </code>{" "}
              và chọn <strong className="text-[#f4f7fb]">Install</strong>. Nếu đã dùng bản cũ, toàn
              bộ dữ liệu tại{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                ~/.vibervnbot
              </code>{" "}
              được giữ nguyên và tự động nhập sang.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="macos">
        <Card className="surface-card rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              macOS 13+ (Apple Silicon &amp; Intel)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#8b95a7]">
            <p>
              Mở{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .dmg
              </code>{" "}
              và kéo ứng dụng vào <strong className="text-[#f4f7fb]">Applications</strong>. Lần đầu
              mở, vào System Settings → Privacy &amp; Security → Open Anyway, hoặc chạy trong
              Terminal:
            </p>
            <CommandBox label="macOS Terminal" command={MAC_XATTR_CMD} />
            <p>Nếu vẫn báo ứng dụng bị hỏng, tự ký một lần:</p>
            <CommandBox label="macOS Codesign" command={MAC_SIGN_CMD} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="linux">
        <Card className="surface-card rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              Linux (x86_64 &amp; arm64 · Không cần Python)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#8b95a7]">
            <p>
              Hỗ trợ gói{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .tar.gz
              </code>{" "}
              (tự cập nhật tại chỗ có hoàn nguyên{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                previous
              </code>
              ),{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .deb
              </code>{" "}
              hoặc{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .AppImage
              </code>
              :
            </p>
            <CommandBox label="Linux Shell" command={LINUX_CMD} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
