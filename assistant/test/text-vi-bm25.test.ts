import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { searchBm25 } from "../src/bm25.js";
import { buildKnowledgeIndex, cleanMdxToMarkdown } from "../src/indexer.js";
import { redactPii, stripVietnameseDiacritics, tokenizeAccented, tokenizeAscii } from "../src/text-vi.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..");
const docsDir = path.join(repoRoot, "docs");
const landingFactsPath = path.join(repoRoot, "assistant", "data", "landing-facts.json");

describe("text-vi & MDX indexer & dual-layer BM25", () => {
  it("normalizes Vietnamese diacritics and preserves đ -> d", () => {
    assert.equal(
      stripVietnameseDiacritics("Đảo động & Cài đặt Ứng dụng"),
      "dao dong & cai dat ung dung",
    );
    const acc = tokenizeAccented("Kho bảo mật browser_vault không lộ mật khẩu");
    assert.ok(acc.includes("browser_vault"));
    assert.ok(acc.includes("không"));
    const asc = tokenizeAscii("Cài đặt .msix trên Windows v0.9.8");
    assert.ok(asc.includes("msix"));
    assert.ok(asc.includes("v0.9.8"));
  });

  it("redacts emails, Vietnamese phone numbers, and API keys", () => {
    const cleaned = redactPii(
      "Liên hệ test@example.com hoặc 0912345678 với key sk-abcdef1234567890",
    );
    assert.ok(cleaned.includes("[EMAIL]"));
    assert.ok(cleaned.includes("[PHONE]"));
    assert.ok(cleaned.includes("[SECRET]"));
    assert.ok(!cleaned.includes("test@example.com"));
    assert.ok(!cleaned.includes("0912345678"));
    assert.ok(!cleaned.includes("sk-abcdef1234567890"));
  });

  it("preserves Mintlify JSX titles from Accordion, Step, Tab, and Card", () => {
    const sample = `
<Accordion title="Cài đặt có cần Python không?">Không cần Python.</Accordion>
<Steps><Step title="Mở Cài đặt">Chọn ACP Agents.</Step></Steps>
<Tabs><Tab title="Windows">Dùng file .msix</Tab></Tabs>
<Card title="VietQR">Tạo mã QR thanh toán</Card>
`;
    const cleaned = cleanMdxToMarkdown(sample);
    assert.ok(cleaned.includes("### Cài đặt có cần Python không?"));
    assert.ok(cleaned.includes("### Bước: Mở Cài đặt"));
    assert.ok(cleaned.includes("### Tab: Windows"));
    assert.ok(cleaned.includes("- **VietQR**:"));
  });

  it("indexes all 28 docs pages (23 original + 5 new) and retrieves accented & non-accented queries", () => {
    const index = buildKnowledgeIndex({ docsDir, landingFactsPath });
    assert.equal(index.docsPagesCount, 28);
    assert.ok(index.validUrls.includes("/docs/dong-lenh"));
    assert.ok(index.validUrls.includes("/docs/huong-dan/team-studio-va-du-an"));
    assert.ok(index.validUrls.includes("/docs/huong-dan/bo-nao-acp-agent"));
    assert.ok(index.validUrls.includes("/docs/huong-dan/the-tuong-tac-va-xuat-file"));
    assert.ok(index.validUrls.includes("/docs/huong-dan/kho-bao-mat-va-trinh-duyet"));
    assert.ok(index.validUrls.includes("/docs/nhan-tin/trinh-duyet-webassembly"));

    // Accented query
    const res1 = searchBm25(index, "Team Studio gồm những thành phần nào?", 6);
    assert.ok(res1.some((r) => r.chunk.url === "/docs/huong-dan/team-studio-va-du-an"));

    // Non-accented query
    const res2 = searchBm25(index, "gan claude code hoac gemini cli lam bo nao acp", 6);
    assert.ok(res2.some((r) => r.chunk.url === "/docs/huong-dan/bo-nao-acp-agent"));

    // Diversity rule: max 2 chunks per URL
    const counts = new Map<string, number>();
    for (const r of res1) {
      counts.set(r.chunk.url, (counts.get(r.chunk.url) ?? 0) + 1);
    }
    for (const c of counts.values()) {
      assert.ok(c <= 2);
    }
  });
});
