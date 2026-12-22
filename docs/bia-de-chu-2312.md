# Bìa slide bị biểu tượng che chữ, rà 23/12/2026

Đo 1.463 bìa có nguồn trong `scripts/slides-src`, rồi mở ảnh thật của 108 bìa bị nghi. 43 bìa có lỗi, **đã dựng lại cả 43**. Đo lại toàn bộ sau khi sửa: 0 bìa bị đè.

6.640 bộ slide khác không có nguồn trong kho (phần lớn là slide của trường), nên không nằm trong phép đo này.

Nguyên nhân chung: tám khuôn `_*-chung.mjs` đặt biểu tượng ở một chỗ cố định bên phải, nên tiêu đề dài chạy vào dưới nó.

Cách sửa: `scripts/slides-src/_bia-voi.mjs` cho biểu tượng tự lên trên tiêu đề khi chạm chữ. Bìa không chạm thì giữ nguyên. `scripts/_render-slides.mjs` nay báo đỏ (thoát 1) nếu bìa vừa dựng còn chữ bị đè hoặc lọt khung. Quét cả kho: `scripts/_kiem-bia-slide.mjs`.

Mỗi bộ chỉ dựng lại trang 001, các trang khác giữ nguyên ảnh cũ, đẩy sang đường phiên bản mới (`v2`, riêng `pr-06-4` là `v3`).

## Mất chữ (27 bìa)

| Khoá | Bộ slide | Dòng tiêu đề bị đè |
|---|---|---|
| Networking for Developers | `nfd-07-5` | X-Forwarded-For and the real client IP |
| Networking for Developers | `nfd-09-1` | Polling, long polling and Server-Sent Events |
| Networking for Developers | `nfd-10-3` | Reverse proxy, forward proxy and tunnels |
| Networking for Developers | `nfd-11-2` | Wireshark: follow a stream, read a slow request |
| Networking for Developers | `nfd-11-4` | A layered troubleshooting checklist |
| Networking for Developers | `nfd-12-1` | Classic questions and how to answer them |
| Networking for Developers | `nfd-12-2` | Scenario rounds: diagnose from a symptom |
| Networking for Developers | `nfd-13-1` | Capstone — build the request stack |
| Networking for Developers | `nfd-13-3` | Optimise: cache, compression, keep-alive, CDN |
| Networking for Developers | `nfd-lab-4` | Lab 4 — Dissecting LabFlow’s TCP |
| Networking for Developers | `nfd-lab-9` | Lab 9 — Wiring LabFlow’s real-time features |
| Networking for Developers | `nfd-lab-10` | Lab 10 — Building LabFlow’s load-balancing tier |
| Nginx | `ngx-03-4` | Timeouts: what each one measures, |
| Nginx | `ngx-04-3` | pay once at build time, not on every request |
| Nginx | `ngx-05-2` | and the leak when something should not |
| Prisma ORM | `pr-06-4` | Drift, and adopting a database that exists |
| Prisma ORM | `pr-08-2` | Naming the shape a query returns |
| Prisma ORM | `pr-09-5` | The query you should not send at all |
| Prisma ORM | `pr-10-1` | Four raw functions, and the one that lets an attac |
| Prisma ORM | `pr-10-2` | The type on $queryRaw is a promise nobody checks |
| Prisma ORM | `pr-10-4` | TypedSQL: raw queries the compiler can check |
| Prisma ORM | `pr-11-2` | A Dockerfile that generates in the right place |
| Prisma ORM | `pr-11-4` | Seeds, data migrations and backfills are three dif |
| Prisma ORM | `pr-12-2` | Seven failure shapes, told apart by their code |
| Prisma ORM | `pr-12-4` | Monitoring: eight panels and eight alerts |
| Prisma ORM | `pr-12-5` | What you know now, and where to go next |
| SDN302 | `sdn-08-2` | env, validation, rate limits & indexes |

## Chỉ chạm mép, vẫn đọc được (12 bìa)

| Khoá | Bộ slide | Dòng tiêu đề bị đè |
|---|---|---|
| Networking for Developers | `nfd-13-4` | Break it on purpose and diagnose |
| Networking for Developers | `nfd-lab-8` | Lab 8 — Auditing LabFlow’s CDN layer |
| Nginx | `ngx-02-4` | and the missing slash that leaks files |
| Nginx | `ngx-03-1` | and the slash that rewrites the path |
| Nginx | `ngx-03-3` | and what REALLY breaks streaming |
| Nginx | `ngx-04-1` | and where the content type comes from |
| Nginx | `ngx-05-5` | staying up while the backend is down |
| Next.js | `nxj-12-4` | useActionState and useFormStatus |
| Prisma ORM | `pr-07-4` | Timeouts, retries and idempotency |
| Prisma ORM | `pr-08-1` | The types you should be importing |
| Prisma ORM | `pr-09-1` | Measure before you change anything |
| Prisma ORM | `pr-09-3` | Indexes your Prisma queries can use |

## Khối mã trống hoặc bị cắt

Quét 22.460 slide có nguồn.

| Bộ | Lỗi | Trạng thái |
|---|---|---|
| `auth-07-5` trang 3, `auth-09-5` trang 3 | khối mã trống | đã dựng lại, `AUTH/v2` |
| `auth-09-3` trang 3 và 4, `auth-lab-8` trang 5 | mã bị cắt bằng dấu … đúng chỗ cần xem | đã dựng lại, `AUTH/v2` |
| `dbi-cs8` trang 19 | mã bị cắt bằng dấu … | chưa sửa |

`scripts/kiem-slide.test.mjs` nay báo đỏ khi một khối mã trong slide trống.
