# SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo

Ứng dụng web huấn luyện tại nhà **không dụng cụ** theo trường phái Isometric & High-Tension Calisthenics, chạy tĩnh trên GitHub Pages, tối ưu cho điện thoại, lưu tiến độ bằng `localStorage` + mã sao lưu chuyển máy và hoạt động offline (PWA).

## Tính năng chính

- **Chế độ lịch tập (mặc định 1 buổi/ngày, buổi tối)**: app gộp trọn Ca Sáng + Ca Tối thành một **buổi tối tổng hợp** (18:00–20:00, ~51–56 phút; Chủ Nhật phục hồi ~37 phút) — có thể đổi sang **2 ca Sáng + Tối** (Ca Sáng 22–24 phút, Ca Tối 30–35 phút, Chủ Nhật tối tùy chọn nghỉ) bất cứ lúc nào trong Tiến độ & Cài đặt mà không mất lịch sử.
- **Hôm nay (time-aware)**: hiển thị đúng buổi theo chế độ đang chọn, đếm ngược khung giờ vàng (mặc định 18:00–20:00; chế độ 2 ca tự chọn Ca Sáng 06:00–08:00 hoặc Ca Tối), checklist 13 thói quen hằng ngày (gồm đi bộ nhanh, đủ đạm, lưỡi vòm miệng – thở mũi, nghỉ cổ/mắt), hồ sơ cá nhân (BMI, đạm mục tiêu), nhắc tập bù nếu lỡ buổi trong 48 giờ và nhắc sao lưu tiến độ.
- **Lộ trình hybrid Isometric + động có tempo**: gồng tĩnh (RKC Plank, Hollow Body, V-Sit, Planche Lean, Side Plank…) kết hợp bài động ít nhịp chậm (Tempo Push-Up, Towel Sliding Row cho cơ xô, Split Squat, Single-Leg Glute Bridge, Dead Bug) và tự kháng lực (Prayer Press, Bicep/Hammer/Lateral Raise).
- **Khối Mặt – Cổ – Dáng hằng ngày**: cân bằng cơ hàm – thái dương – gò má (mặc định ưu tiên nhả bên trái cho người hay nhai bên trái), xoa ấm & kích hoạt cơ thái dương, Chin Tuck tựa tường chữa cổ rùa, Wall Angel chỉnh dáng đứng, thư giãn mắt 20-20-20, thở mũi – khép môi – lưỡi vòm miệng; kèm giãn cơ ngực khung cửa (Thứ 4/Thứ 7) và giãn cơ gập hông (Thứ 3/Thứ 6). Ở chế độ mặc định, toàn bộ khối này nằm trong buổi tối tổng hợp; ở chế độ 2 ca, khối nằm ở Ca Sáng.
- **PT rảnh tay thông minh**: đồng hồ đếm ngược cỡ lớn, tự chuyển chuẩn bị → tập/gồng → nghỉ → bài tiếp theo; **nghỉ là hiện sẵn bài kế tiếp** (tên, mô hình 3D, hướng dẫn từng bộ phận, mẹo, lỗi sai, các bước) để đọc trước không phải chờ sát giờ; **tự lưu tiến độ trong buổi** theo từng hiệp/bên/giây — chuyển tab, khóa máy hay tải lại trang rồi quay về vẫn tiếp tục đúng chỗ đang dừng (tự tạm dừng, có thẻ “Tiếp tục buổi tập” ở Hôm nay); tiếng bíp Web Audio API, giọng PT Web Speech API với lời thoại riêng cho từng bài (tư thế đầu – thân – tay – chân, nhịp thở, câu cổ vũ ngọt ngào kiểu bạn gái), +10 giây, bỏ qua, xem video (tự tạm dừng), giữ màn hình sáng (Wake Lock).
- **Mô hình 3D tư thế tương tác**: mỗi bài có mô hình khớp 3D riêng (40 chuyển động cho 41 bài) có thể kéo ngang để xoay 360°, nút xoay/góc chuẩn, phát – dừng chuyển động minh họa, làm nổi vùng cơ mục tiêu, mũi tên lực/chuyển động, bối cảnh sàn – tường – khung cửa – khăn, và bảng **“Tư thế chuẩn từng bộ phận”** (Đầu & cổ, Thân & hông, Tay, Chân) hiển thị cả trong buổi tập lẫn Lộ trình.
- **Lộ trình 7 ngày + Lịch 30 ngày**: checklist từng ngày kể từ ngày bắt đầu (có thể đặt 01/01/2027), trạng thái đã tập / tập bù / cần bù / bỏ qua / tập trước, quy tắc nghỉ Chủ Nhật và tập bù trong 48 giờ, tự động cuộn sang chu kỳ 30 ngày kế tiếp; ở chế độ 1 buổi/ngày chỉ có 1 chấm và 1 thẻ buổi tổng hợp mỗi ngày, lịch sử đổi qua lại 1↔2 ca vẫn được giữ.
- **Video hướng dẫn sẵn có (tiếng Việt + tiếng Anh)**: 41 bài / 40 video chuẩn quốc tế + 40 video hướng dẫn tiếng Việt đã kiểm tra qua oEmbed và khả năng nhúng — mặc định phát bản tiếng Việt, có nút chuyển sang bản tiếng Anh, kèm nút tìm kiếm và ô ghim link YouTube yêu thích.
- **Cẩm nang kiến thức**: nguyên lý gồng tĩnh + động, giảm mỡ bụng, dinh dưỡng cá nhân hóa + thực đơn mẫu 7 ngày, vận động hằng ngày, **mặt & tư thế** (lệch mặt do nhai một bên, giới hạn thật của thái dương/đường hàm/mắt–mũi–miệng, cổ rùa – gù vai – dáng đứng), core kiểm soát & kéo dài thời gian, quy tắc nghỉ – tập bù, phục hồi & an toàn, **lộ trình 12 tháng 2027 tới 6 múi**.
- **Core kiểm soát**: Kegel Hold, Reverse Kegel & thở 4-6, Glute Bridge / Single-Leg Glute Bridge, Dead Bug, Side Plank được xếp vào lịch hằng ngày.
- **Tiến độ**: chuỗi ngày tập, số buổi đã tập (buổi tối tổng hợp hoặc Sáng/Tối), biểu đồ vòng bụng & cân nặng, tăng tiến +5s/+10s, cá nhân hóa lệch mặt theo bên, kỷ lục RKC Plank, hồ sơ chiều cao/cân nặng/ngày bắt đầu, bộ chọn chế độ 1 buổi/ngày (mặc định) hoặc 2 ca/ngày.
- **An toàn dữ liệu & chuyển máy không mất tiến độ**: lưu `localStorage` kèm bản sao dự phòng, cập nhật app giữ nguyên tiến độ; tạo **mã sao lưu** (`SPT1Z...`, nén deflate + base64url) để sao chép/chia sẻ sang Google Drive – Ghi chú – Zalo và khôi phục trên điện thoại mới, hoặc xuất/nhập tệp JSON; service worker cache vỏ app để dùng offline.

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
