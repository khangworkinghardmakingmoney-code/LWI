# Leading with Impact · Landing page

Trang đăng ký lớp **Leading with Impact** (16–17/1/2027, TSA Thảo Điền) của The New Leaders.
HTML tĩnh, chạy bằng GitHub Pages: https://khangworkinghardmakingmoney-code.github.io/LWI/

## Thư mục

- `index.html`: toàn bộ trang (CSS và JS nằm trong file).
- `img/`, `cert/`: ảnh, logo và 2 file chứng nhận mẫu dùng trên trang. `img/share.jpg` là ảnh khi chia sẻ link (1200×630).
- `google-apps-script/lwi-register.gs`: script nhận dữ liệu 2 form và ghi vào Google Sheet.

`index.html` được tạo từ bản thiết kế (Demo tổng LWI) bằng `build_lwi_demo.py`. Muốn sửa chữ thì sửa ở bản thiết kế rồi build lại, đừng sửa tay trong `index.html`, vì lần build sau sẽ ghi đè.

> Ngày 29/12/2026, `index.html` được sửa trực tiếp (form, nguồn đăng ký, học phí, CTA) vì không tìm thấy bản thiết kế và `build_lwi_demo.py` trên máy. Nếu build lại từ bản thiết kế cũ, các thay đổi này sẽ mất.

## Form → Google Sheet

Trang có 2 form: **Giữ chỗ (đầu trang)** và **Đăng ký (cuối trang)**. Cả 2 gửi về cùng một Sheet, cột "Form" ghi người đăng ký đến từ form nào.

1. Tạo Google Sheet mới → Extensions → Apps Script → dán `google-apps-script/lwi-register.gs` → Save.
2. Deploy → New deployment → Web app · Execute as: **Me** · Who has access: **Anyone** → cấp quyền.
3. Copy Web app URL (`https://script.google.com/macros/s/.../exec`), tạo file `endpoint.txt` cạnh `index.html` chứa đúng URL đó, rồi build lại trang.
4. Kiểm tra: mở URL `/exec` trên trình duyệt, phải thấy `{"ok":true,"service":"lwi-register"}`.

Sửa script sau này: Deploy → Manage deployments → Edit → Version: **New version**. URL giữ nguyên.

Khi chưa có `endpoint.txt`, form báo "Form chưa được kết nối" thay vì âm thầm mất dữ liệu.

Mỗi đăng ký còn lưu hình thức đăng ký, số người và nguồn (UTM đầu tiên, UTM gần nhất, `ref`) vào các cột bên phải. Phải deploy bản mới của `lwi-register.gs` thì các cột này mới được ghi.

Đo lường: dán mã GTM vào `LWI_GTM_ID` trong `index.html`. Trang gửi các sự kiện `cta_click`, `form_start` và `generate_lead` vào `dataLayer`, không kèm thông tin cá nhân.

Script kiểm tra lại mọi thứ ở phía server:
- Đủ các trường bắt buộc và có tick đồng ý.
- Chỉ nhận email doanh nghiệp.
- Có ô ẩn để bắt bot.
- Chặn chèn công thức vào Sheet.
- Giữ số 0 đầu của số điện thoại.
- Có khoá để 2 người gửi cùng lúc không bị mất dòng.

## Đưa lên web

```bash
git add -A && git commit -m "…" && git push
```

GitHub Pages lấy thư mục gốc của nhánh `main`. Sau khoảng 1 phút trang tự cập nhật.
