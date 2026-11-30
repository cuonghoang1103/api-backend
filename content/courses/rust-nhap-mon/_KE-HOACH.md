# Kế hoạch — khoá `rust-nhap-mon` (Rust nhập môn cho dân Java/Node — an toàn bộ nhớ, hiệu năng, công cụ hiện đại) — 30/11/2026

Yêu cầu người dùng (30/11 tối): thấy Rust "nổi mấy bữa nay", hỏi là gì ⇒ **"đừng quên nha, nếu nó quan trọng cũng tạo khung trước sau này học làm sau"**.
Trạng thái: **CHỈ KHUNG** — chưa soạn bài, chưa có `rust-nhap-mon.mjs`, chưa đăng ký khoá. Ưu tiên SAU Java Core chuyên sâu + ôn phỏng vấn Java
(mục tiêu gần: OJT FPT Software — Java/Spring/Node/SQL/React). Soạn khi Gemini (agy) có hạn mức lại (~03/12 trở đi) và hàng soạn rảnh.

Rà 30/11: web CHƯA có khoá Rust; Rust chỉ được nhắc trong `content/roadmap/backend.json`, `blockchain.json`, `ai-engineer.json`.

## 0. Mục 0 — 6 ý mở đầu (luật feedback_mo_dau_khoa_6_y)
1. **Là gì + lịch sử:** Graydon Hoare (2006, dự án cá nhân) → Mozilla tài trợ 2009–2010 → 1.0 tháng 5/2015 → Rust Foundation 2021; edition 2015/2018/2021/2024.
2. **Khác công nghệ lân cận:** C/C++ (không GC, nhưng Rust chặn lỗi bộ nhớ lúc biên dịch), Go (có GC, đơn giản hơn), Java/Node (GC + runtime), Zig.
3. **Nền cần trước:** biết một ngôn ngữ (Java PRO192 / JS), con trỏ & stack/heap cơ bản (CSD201, OS-dev), dòng lệnh.
4. **Học xong làm gì:** viết CLI nhanh, dịch vụ web hiệu năng cao (Axum), WebAssembly cho frontend, module gọi từ Node (napi-rs), đọc hiểu công cụ dev viết bằng Rust.
5. **Hệ thống lớn thật (cần kiểm nguồn khi soạn):** Linux kernel nhận Rust (6.1), Android, Chrome, Windows (một phần), Cloudflare (Pingora), Discord (dịch vụ đọc trạng thái),
   AWS Firecracker, công cụ dev: uv, ruff, SWC, Turbopack, Biome, Deno.
6. **Học kèm khoá nào:** Java Core chuyên sâu (so sánh GC ↔ ownership, đa luồng ↔ Send/Sync), OS-dev (bộ nhớ, luồng), Node/NestJS (napi-rs), Docker (đóng gói binary tĩnh).

## 1. Khung chương (dự kiến, prefix bài `rst`)
- **0** Bắt đầu: 6 ý ở trên · cài rustup/cargo · Hello world · cargo new/build/run/test · so sánh nhanh với Java/Node.
- **1** Cú pháp nền: biến & `mut`, kiểu cơ bản, hàm, điều khiển luồng, shadowing — đối chiếu với Java/JS.
- **2** ⭐ Ownership & borrowing: move/copy/clone, tham chiếu `&`/`&mut`, luật mượn, lifetime cơ bản — liên tưởng đời thường (sách thư viện: một người giữ / nhiều người đọc).
- **3** Struct, enum, `match`, `Option`/`Result` (không có null, không có exception) — so với `Optional` Java và try/catch.
- **4** Collections & chuỗi: `Vec`, `HashMap`, `String` vs `&str`, UTF-8 (tiếng Việt!).
- **5** Trait & generics: trait ≈ interface, trait object vs generic, `impl Trait`, derive.
- **6** Xử lý lỗi thật: `?`, `thiserror`/`anyhow`, panic khi nào.
- **7** Module, crate, cargo, crates.io, test & doc test, clippy, rustfmt.
- **8** Smart pointer: `Box`, `Rc`/`Arc`, `RefCell`, `Mutex` — so với tham chiếu Java.
- **9** Đồng thời "không sợ": thread, `Send`/`Sync`, channel — vì sao data race bị chặn lúc biên dịch (so với JMM bên Java Core ch.9).
- **10** Async: `async/await`, Tokio — so với event loop Node và virtual thread Java.
- **11** Web backend với Axum + SQLx (PostgreSQL) — REST API nhỏ, so với Spring Boot/NestJS.
- **12** Rust ở nơi bạn đã dùng: napi-rs (module cho Node), WebAssembly (wasm-pack) cho React, CLI với clap.
- **13** Góc hacker & an toàn: lỗi bộ nhớ kinh điển C/C++ (CVE thật) Rust chặn ra sao, `unsafe` là gì, cái Rust KHÔNG chặn (lỗi logic, deadlock, rò rỉ).
- **14** Dự án cuối khoá: **CLI + API nhỏ** (vd. công cụ đọc log nhanh — nối với khoá Log A–Z) hoặc module tăng tốc cho Node.
- Mỗi chương: lab chạy thật + quiz; mỗi bài có liên tưởng đời thường + tình huống thật + video YouTube ngoài (luật chung mọi khoá).

## 2. Chống trùng
Khoá này KHÔNG dạy lại: con trỏ/stack-heap (OS-dev, CSD201) — chỉ nhắc + link; REST/DB nền (Spring Boot, PostgreSQL) — chỉ so sánh.

## 3. Sản xuất (khi tới lượt)
Theo khuôn dây chuyền Java Core (`~/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/HUONG-DAN.txt`): Gemini soạn → máy kiểm (code chạy thật bằng
`cargo test`, output đối chiếu) → Claude soát → ghép. Khi bắt đầu: tạo `content/courses/rust-nhap-mon.mjs` + đăng ký khoá + ảnh bìa (`scripts/course-cover-offline.mjs`).
