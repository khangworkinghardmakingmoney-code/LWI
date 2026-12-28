/**
 * Leading with Impact: nhận dữ liệu 2 form trên index.html (Giữ chỗ đầu trang, Đăng ký cuối trang)
 * và ghi vào Google Sheet.
 *
 * Cách cài (một lần):
 *  1. Tạo Google Sheet mới (vd "LWI · Đăng ký 19-20/12") → Extensions (Tiện ích) → Apps Script.
 *  2. Xoá code mẫu, dán toàn bộ file này vào Code.gs → Save.
 *  3. Deploy → New deployment → loại "Web app":
 *       Execute as: Me   ·   Who has access: Anyone
 *  4. Cấp quyền khi được hỏi, copy "Web app URL" (dạng https://script.google.com/macros/s/.../exec)
 *     và gửi cho Claude (hoặc dán vào file endpoint.txt trong thư mục LWI rồi build lại).
 *  Sửa code sau này: Deploy → Manage deployments → Edit (bút chì) → Version: New version → Deploy.
 *  Làm vậy URL giữ nguyên, không phải sửa trang web.
 */

const SHEET_NAME = 'Đăng ký';

// Cột mới luôn nằm bên phải các cột cũ để dữ liệu cũ không bị lệch. Tên cột phải giữ nguyên,
// vì tab "Form gốc" của sheet HQ tìm dữ liệu theo tên này.
const EXTRA_FIELDS = [
  'registration_type', 'group_size',
  'first_time', 'first_utm_source', 'first_utm_medium', 'first_utm_campaign', 'first_utm_content',
  'last_time', 'last_utm_source', 'last_utm_medium', 'last_utm_campaign', 'last_utm_content',
  'ref',
];

const HEADERS = [
  'Thời gian', 'Form', 'Họ và tên', 'Số điện thoại', 'Email doanh nghiệp',
  'Chức danh', 'Công ty', 'Biết lớp qua đâu', 'Đồng ý chia sẻ thông tin & hình ảnh',
].concat(EXTRA_FIELDS);

// Giữ giống LWI_FREE trong index.html
const FREE_EMAIL = /@((gmail|googlemail|ymail|rocketmail|hotmail|msn|icloud|aol|protonmail)\.[a-z.]+|(yahoo|outlook|live)\.([a-z]{2,3}|com?\.[a-z]{2})|(me|mac|zoho|mail|qq|163|126)\.com|(proton|pm)\.me|gmx\.(com|net|de)|yandex\.(com|ru))$/i;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = e.parameter;
    // Ô bẫy: người thật không thấy nên để trống, bot thì hay điền vào
    if (p.website) return json_({ ok: true });

    // Bắt buộc ở cả 2 form. Không bắt buộc registration_type, để người đang mở trang bản cũ vẫn gửi được
    const required = ['name', 'phone', 'email', 'title', 'company', 'consent'];
    const missing = required.filter(function (k) { return !String(p[k] || '').trim(); });
    if (missing.length) return json_({ ok: false, error: 'missing_fields', fields: missing });

    const email = String(p.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'invalid_email' });
    if (FREE_EMAIL.test(email)) return json_({ ok: false, error: 'free_email' });

    getSheet_().appendRow([
      new Date(),
      cell_(p.form || 'Không rõ', 40),
      cell_(p.name, 100),
      // Luôn thêm ' để Sheets giữ số 0 đầu của số điện thoại (và không coi là công thức)
      "'" + clean_(p.phone, 20),
      cell_(email, 150),
      cell_(p.title, 100),
      cell_(p.company, 150),
      cell_(p.source, 100),
      'Có',
    ].concat(EXTRA_FIELDS.map(function (k) { return cell_(p[k], 150); })));
    return json_({ ok: true });
  } catch (err) {
    console.error(err); // xem ở mục Executions, không trả chi tiết lỗi ra ngoài
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

// Mở link /exec trên trình duyệt để kiểm tra script đã chạy
function doGet() {
  return json_({ ok: true, service: 'lwi-register' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

// Bỏ khoảng trắng thừa, ký tự điều khiển và cắt theo độ dài tối đa
function clean_(value, maxLength) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

// Chống chèn công thức: ô bắt đầu bằng = + - @ bị Sheets coi là công thức, thêm ' để luôn là chữ
function cell_(value, maxLength) {
  const text = clean_(value, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
