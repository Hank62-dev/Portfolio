# Xây lại portfolio: "Một request đi qua hệ thống"

Phạm vi: chỉ trang portfolio (`src/portfolio/` và phần khung `src/app/` phục vụ nó). `spacehank`, `server`, `android` không đổi.

## 1. Vấn đề của bản cũ

- Trang chủ dài 25 màn hình, 13 section.
- Hiệu ứng chạy chồng nhau: hạt, đường đồng mức, nhiễu, con trỏ riêng, dây kéo, dev mode, màn che khi chuyển trang, marquee, interlude. Không có cái nào là điểm nhấn.
- Liên hệ xuất hiện hai lần. Bảng tuần hoàn công nghệ khó đọc. Một số tiêu đề bị hiệu ứng cắt mất chữ.

## 2. Ý tưởng

Câu chuyện đã có sẵn trong nội dung: **"Từ từng pixel đến tận pipeline"**. Cả trang là một request đi từ màn hình xuống tới lúc deploy:

| Chương | Id | Nội dung | Màu |
| --- | --- | --- | --- |
| Request | `top` | tên, một câu, mô hình 4 tầng tách ra khi cuộn | giấy |
| Người | `about` | Huy là ai, chân dung, ba sự thật | giấy |
| Giao diện | `work` | 5 dự án chính (xếp chồng), dự án nhỏ gấp lại | tím iris |
| Dịch vụ | `stack` | cách làm việc, công nghệ theo tầng | giấy |
| Dữ liệu | `activity` | số liệu GitHub thật | mực đêm |
| Triển khai | `lab` | thử nghiệm, phòng trưng bày 3D (bấm mới tải) | xanh ngọc |
| 200 OK | `contact` | liên hệ, cửa hàng, sổ lưu bút | san hô |

## 3. Thứ riêng của trang này

1. **Thanh trace** thay cho thanh cuộn trang trí: mỗi chương là một span, đầy dần theo vị trí đọc, bấm để nhảy. Cuối trang trả về `200 OK` kèm thời gian bạn đã ở lại.
2. **Soi tầng (X-ray)**: mỗi thẻ dự án lật được từ "người dùng thấy gì" sang "bên dưới có gì" (interface / service / data / delivery), lấy từ dữ liệu dự án.
3. **Bảng lệnh ⌘K / Ctrl K**: nhảy tới chương, mở dự án, chép email, đổi ngôn ngữ, đổi giao diện. Trên điện thoại nó là menu.

## 4. Thiết kế

- Chữ: Bricolage Grotesque (tiêu đề), Be Vietnam Pro (nội dung, dựng cho tiếng Việt), JetBrains Mono (chỉ cho trace). Tự host, không gọi Google Fonts.
- Màu: giấy `#EEF0F8`, mực `#14123B`, bốn màu tầng: iris `#4B3DF5`, san hô `#FF6B74`, hổ phách `#FFB31A`, ngọc `#0B7A58`.
- Chuyển động: một khoảnh khắc lớn (mô hình tầng ở hero), còn lại chỉ phản hồi theo thao tác. Tôn trọng `prefers-reduced-motion`.

## 5. Tham khảo

Rút ra từ [Envato: xu hướng 2026](https://elements.envato.com/learn/web-design-trends) và [Really Good Designs](https://reallygooddesigns.com/interactive-portfolio-examples/): chuyển động phải mang nội dung; hiện dần mọi phần tử, chuyển trang lâu và 3D nặng là lỗi phổ biến. Chỉ học nguyên tắc, không chép thiết kế của trang nào.

Thư viện: `motion` (chuyển động theo cuộn), `cmdk` (bảng lệnh), `@number-flow/react` (số chạy), `lenis` (cuộn mượt, đã có), Radix (hộp thoại, đã có).

## 6. Các đợt (mỗi đợt một commit)

1. Nền móng: thư viện, phông, token riêng cho portfolio, thanh trên, trace, bảng lệnh; gỡ hiệu ứng toàn trang.
2. Trang chủ mới.
3. Trang dự án và chuyển cảnh.
4. Dọn code chết, test, changelog.

## 7. An toàn

- Làm trên nhánh `redesign/portfolio`, không push.
- Token mới chỉ áp khi `<html data-site="portfolio">`, nên SpaceHank giữ nguyên giao diện.
- Không đổi khoá `localStorage`, đường dẫn, API hay `vercel.json`.
- Trước mỗi commit: `lint`, `test`, `build`; chụp màn hình desktop và điện thoại.
