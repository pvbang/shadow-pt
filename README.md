# SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo

Ứng dụng web huấn luyện tại nhà **không dụng cụ** theo trường phái Isometric & High-Tension Calisthenics, chạy tĩnh trên GitHub Pages, tối ưu cho điện thoại, lưu tiến độ bằng `localStorage` và hoạt động offline (PWA).

## Tính năng chính

- **Hôm nay (time-aware)**: tự chọn Ca Sáng (06:00–08:00) hoặc Ca Tối (18:00–20:00), đếm ngược khung giờ vàng, checklist 8 thói quen hằng ngày, nhắc tập bù nếu lỡ buổi trong 48 giờ.
- **PT rảnh tay**: đồng hồ đếm ngược cỡ lớn, tự chuyển chuẩn bị → gồng giữ → nghỉ → bài tiếp theo, tiếng bíp bằng Web Audio API, giọng PT bằng Web Speech API, +10 giây, bỏ qua, xem video (tự tạm dừng), giữ màn hình sáng (Wake Lock).
- **Lộ trình 7 ngày + Lịch 30 ngày**: checklist từng ngày kể từ ngày bắt đầu, trạng thái đã tập / tập bù / cần bù / bỏ qua, quy tắc nghỉ Chủ Nhật và tập bù trong 48 giờ, tự động cuộn sang chu kỳ 30 ngày kế tiếp.
- **Video hướng dẫn sẵn có**: mỗi bài có video YouTube mặc định đã chọn lọc (nhúng `youtube-nocookie.com`), kèm nút tìm kiếm tiếng Anh / tiếng Việt và ô ghim link YouTube yêu thích.
- **Cẩm nang kiến thức**: nguyên lý gồng tĩnh, giảm mỡ bụng, dinh dưỡng + thực đơn mẫu 7 ngày, vận động hằng ngày, lệch mặt, core kiểm soát & kéo dài thời gian, quy tắc nghỉ – tập bù, phục hồi & an toàn.
- **Core kiểm soát**: Kegel Hold, Reverse Kegel & thở 4-6, Glute Bridge Hold được xếp vào khối Ca Tối.
- **Tiến độ**: chuỗi ngày tập, số buổi Sáng/Tối, biểu đồ vòng bụng & cân nặng, tăng tiến +5s/+10s, cá nhân hóa lệch mặt theo bên, kỷ lục RKC Plank.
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
