# SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo

Ứng dụng web huấn luyện tại nhà **không dụng cụ** theo trường phái Isometric & High-Tension Calisthenics, chạy tĩnh trên GitHub Pages, tối ưu cho điện thoại, lưu tiến độ bằng `localStorage` và hoạt động offline (PWA).

## Tính năng chính

- **Hôm nay (time-aware)**: tự chọn Ca Sáng (06:00–08:00, ~16–18 phút) hoặc Ca Tối (18:00–20:00, ~30–33 phút), đếm ngược khung giờ vàng, checklist 10 thói quen hằng ngày (gồm đi bộ nhanh & đủ đạm), hồ sơ cá nhân (BMI, đạm mục tiêu), nhắc tập bù nếu lỡ buổi trong 48 giờ.
- **Lộ trình hybrid Isometric + động có tempo**: gồng tĩnh (RKC Plank, Hollow Body, V-Sit, Planche Lean, Side Plank…) kết hợp bài động ít nhịp chậm (Tempo Push-Up, Towel Sliding Row cho cơ xô, Split Squat, Single-Leg Glute Bridge, Dead Bug) và tự kháng lực (Prayer Press, Bicep/Hammer/Lateral Raise).
- **PT rảnh tay**: đồng hồ đếm ngược cỡ lớn, tự chuyển chuẩn bị → tập/gồng → nghỉ → bài tiếp theo, tiếng bíp bằng Web Audio API, giọng PT bằng Web Speech API, +10 giây, bỏ qua, xem video (tự tạm dừng), giữ màn hình sáng (Wake Lock).
- **Lộ trình 7 ngày + Lịch 30 ngày**: checklist từng ngày kể từ ngày bắt đầu (có thể đặt 01/01/2027), trạng thái đã tập / tập bù / cần bù / bỏ qua / tập trước, quy tắc nghỉ Chủ Nhật và tập bù trong 48 giờ, tự động cuộn sang chu kỳ 30 ngày kế tiếp.
- **Video hướng dẫn sẵn có**: mỗi bài (34 bài / 33 video khác nhau) có video YouTube mặc định đã chọn lọc và kiểm tra qua oEmbed (nhúng `youtube-nocookie.com`), kèm nút tìm kiếm tiếng Anh / tiếng Việt và ô ghim link YouTube yêu thích.
- **Cẩm nang kiến thức**: nguyên lý gồng tĩnh + động, giảm mỡ bụng, dinh dưỡng cá nhân hóa + thực đơn mẫu 7 ngày, vận động hằng ngày, lệch mặt, core kiểm soát & kéo dài thời gian, quy tắc nghỉ – tập bù, phục hồi & an toàn, **lộ trình 12 tháng 2027 tới 6 múi**.
- **Core kiểm soát**: Kegel Hold, Reverse Kegel & thở 4-6, Glute Bridge / Single-Leg Glute Bridge, Dead Bug, Side Plank được xếp vào lịch hằng ngày.
- **Tiến độ**: chuỗi ngày tập, số buổi Sáng/Tối, biểu đồ vòng bụng & cân nặng, tăng tiến +5s/+10s, cá nhân hóa lệch mặt theo bên, kỷ lục RKC Plank, hồ sơ chiều cao/cân nặng/ngày bắt đầu.
- **An toàn dữ liệu**: lưu `localStorage` kèm bản sao dự phòng, xuất/nhập tệp JSON; service worker cache vỏ app để dùng offline.

## Chạy local

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (node:test + tsx)
npm run typecheck
npm run lint
npm run build      # static export → out/ (mặc định basePath /shadow-pt)
```

Để build thử với basePath rỗng (serve ở root):

```bash
NEXT_PUBLIC_BASE_PATH= next build
```

## Deploy GitHub Pages

Workflow `.github/workflows/deploy.yml` tự động test, build static export với `NEXT_PUBLIC_BASE_PATH=/shadow-pt` và deploy lên GitHub Pages mỗi khi push lên `main`.

Trang live: https://pvbang.github.io/shadow-pt/
