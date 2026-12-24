# Portfolio: một cuốn phim ba hồi

Phạm vi: trang portfolio (`src/portfolio/`, khung `src/app/`). `spacehank`, `server`, `android` không đổi.

## Hướng đã chốt

Bản đầu (bốn màu, khối xếp tầng, nút tròn) bị bỏ vì trông nhựa và con nít. Trong ba bản mẫu, hướng được chọn là **điện ảnh**: đen trắng, ảnh chân dung tràn màn hình, chữ nén cao, kể theo ba hồi.

## Cốt truyện

| Cảnh | Id | Nội dung |
| --- | --- | --- |
| Hồi I · Người đứng sau | `top` | tên trên ảnh chân dung, rồi vài dòng về người đó |
| Hồi II · Những thứ đã dựng | `work` | mỗi dự án một cảnh toàn màn hình; dự án nhỏ là "cảnh đã cắt" |
| Hồi III · Ca đêm | `night` | một đêm 22:00–06:00 trên thành phố commit (ba nguyên tắc theo từng mốc giờ), poster nhân vật cho công cụ, thử nghiệm là bảng clapper |
| Credits | `contact` | bảng tên cuối phim, email, sổ lưu bút, cửa hàng, hậu trường 3D (phòng chiếu toàn màn hình: 3 phòng, video, số liệu commit trong `data/history.js`, lọc công nghệ, tự chiếu) |

## Quy tắc thiết kế

- Chỉ đen, trắng ngà và xám. **Màu chỉ thuộc về sản phẩm**: ảnh dự án lên màu khi cảnh vào khung.
- Góc vuông, nét mảnh. Oswald cho tiêu đề, Be Vietnam Pro cho nội dung, cả hai tự host.
- Chuyển động: màn mở một lần, cảnh sau trượt đè cảnh trước, chữ nổi lên từ nền đen. Tắt hết khi bật `prefers-reduced-motion`.
- Điều hướng: mã thời gian ở đáy, danh sách phân cảnh bằng Ctrl K / ⌘K.

## Lớp điện ảnh

- **Trailer** vài giây trước màn mở, chỉ lần đầu; bỏ qua được, không hiện khi bật giảm chuyển động.
- **Poster ba lớp:** ánh sáng, tên, rồi người đứng trước chữ (ảnh đã tách nền).
- **Video** màn hình của dự án (`public/videos/`), chỉ chạy ở cảnh đang xem.
- **Âm thanh** tạo bằng Web Audio, mặc định tắt.
- **Hạt phim**, tối bốn góc, và **cảnh sau credits** với bảng clapper.

## Thư viện

`motion` (chuyển động theo cuộn), `cmdk` (danh sách phân cảnh), `lenis` (cuộn mượt), Radix.
