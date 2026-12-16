"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function InstallTabs() {
  return (
    <Tabs defaultValue="windows" className="w-full">
      <TabsList className="mx-auto mb-4 h-10 w-full max-w-md rounded-full bg-white/[0.06] p-1">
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
        <Card className="glass rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              Windows 11 22H2+ (Không cần cài Python)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#9aa6b8]">
            <p>
              Tải chứng chỉ và file{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .msix
              </code>{" "}
              (hoặc trình cài NSIS). Tin cậy chứng chỉ{" "}
              <strong className="text-[#f4f7fb]">một lần</strong> trong PowerShell chạy bằng quyền
              Administrator:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#070a0f] p-4 font-mono text-xs text-emerald-200">
              {`Import-Certificate -FilePath .\\ViberVN-signing.cer -CertStoreLocation Cert:\\LocalMachine\\TrustedPeople`}
            </pre>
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
        <Card className="glass rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              macOS 13+ (Apple Silicon &amp; Intel)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#9aa6b8]">
            <p>
              Mở{" "}
              <code className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-[#f4f7fb]">
                .dmg
              </code>{" "}
              và kéo ứng dụng vào <strong className="text-[#f4f7fb]">Applications</strong>. Lần đầu
              mở, vào System Settings → Privacy &amp; Security → Open Anyway, hoặc chạy trong
              Terminal:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#070a0f] p-4 font-mono text-xs text-emerald-200">
              {`xattr -dr com.apple.quarantine "/Applications/ViberVN Bot.app"`}
            </pre>
            <p>Nếu vẫn báo ứng dụng bị hỏng, tự ký một lần:</p>
            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#070a0f] p-4 font-mono text-xs text-emerald-200">
              {`codesign --force --deep --sign - "/Applications/ViberVN Bot.app"`}
            </pre>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="linux">
        <Card className="glass rounded-3xl border-white/[0.08] bg-transparent ring-0">
          <CardHeader>
            <CardTitle className="text-lg text-[#f4f7fb]">
              Linux (x86_64 &amp; arm64 · Không cần Python)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#9aa6b8]">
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
            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#070a0f] p-4 font-mono text-xs text-emerald-200">
              {`chmod +x VibervnbotBundled-*-linux-x86_64.AppImage
./VibervnbotBundled-*-linux-x86_64.AppImage`}
            </pre>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
