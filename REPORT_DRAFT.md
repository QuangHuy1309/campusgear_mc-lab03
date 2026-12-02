# MC-Lab03 — CampusGear — Báo cáo nháp

> Bản nháp phần chữ theo đúng cấu trúc báo cáo mẫu MC-Lab02 và mục 7 tài liệu Requirement. Bạn chụp ảnh minh chứng E1–E10 khi chạy thực tế trên máy/emulator và chèn vào file PDF `22110074_LamQuangHuy_MC-Lab03.pdf`.

---

## 1. Thông tin sinh viên
- **Họ và tên:** Lâm Quang Huy
- **MSSV:** 22110074
- **Lớp:** 23TTH
- **Môn:** Tính Toán Di Động (Mobile Computing)
- **Đề tài:** **CampusGear** — Ứng dụng mượn thiết bị phòng thực hành (React Native + Expo + TypeScript Strict Mode)

---

## 2. App Overview (E1)
- **Tên ứng dụng:** CampusGear
- **Mục đích:** Giúp sinh viên xem danh sách thiết bị phòng thực hành của trường, kiểm tra số máy còn, lập phiếu mượn, tính tiền cọc/phí dịch vụ minh bạch và theo dõi trạng thái duyệt phiếu.
- **Persona:** Sinh viên các lớp thực hành/đồ án cần mượn nhanh mạch vi điều khiển, thiết bị di động/VR hoặc thiết bị ảnh–âm thanh tại phòng thiết bị.
- **4 màn hình chính:**
  1. **Danh sách thiết bị (`/`, `CatalogScreen`):** Tải dữ liệu bất đồng bộ qua `catalogService` (có Loading, Error, Thử lại), banner giới thiệu, tìm kiếm không dấu, lọc theo nhóm/`Còn máy`, lưới `FlatList` 2 cột hiện số lượng đang chọn trên từng thẻ và thanh `SlipBar` ở đáy.
  2. **Chi tiết thiết bị (`/equipment`, `EquipmentScreen`):** Hiện ảnh lớn, tên, tiền cọc, mô tả, phụ kiện kèm theo (nếu có), số máy còn và số lượng đã có trong phiếu; nút `Thêm vào phiếu mượn` (khóa khi hết máy và báo rõ lý do khi chạm giới hạn) cùng nút `Xem phiếu mượn`.
  3. **Phiếu mượn (`/slip`, `SlipScreen`):** Tăng/giảm số lượng từng thiết bị (giảm về `0` tự xóa dòng), chọn số ngày mượn (`1–7`), chọn mục đích (`Môn học`, `Đồ án`, `Sự kiện`), nhập mô tả sự kiện (`>= 10` ký tự khi chọn `Sự kiện`), bảng tiền cọc/phí dịch vụ/tổng cộng tự tính theo derived data, nút `Gửi phiếu mượn` có khóa chống bấm lặp.
  4. **Kết quả (`/result`, `ResultScreen`):** Hiển thị mã phiếu (`CGxxxx`), tóm tắt thiết bị/ngày/tổng tiền và `StatusTimeline` tự chuyển 3 bước (`Chờ duyệt → Đã duyệt → Sẵn sàng nhận máy`) bằng timer có cleanup.
- **Luồng màn hình:**
  `Danh sách (/)` → chọn thiết bị → `Chi tiết (/equipment)` → thêm vào phiếu → `Phiếu mượn (/slip)` → gửi thành công (`router.replace("/result")`) → `Kết quả (/result)` → `Về danh sách (router.dismissTo("/"))`.

---

## 3. Types & Data (E3)
- **Các kiểu chính trong `src/types/equipment.ts` và `src/types/borrow.ts`:**
  - `EquipmentCategory = "board" | "mobile" | "media"` (Union literal giới hạn 3 nhóm hợp lệ).
  - `Equipment`: `id`, `name`, `category`, `deposit`, `stock`, `description`, `image`, `accessories?` (optional).
  - `BorrowItem`: `{ equipment: Equipment; quantity: number }`.
  - `Purpose = "course" | "project" | "event"`.
  - `SlipStatus = "pending" | "approved" | "ready"`.
  - `PriceSummary`: `{ depositTotal: number; serviceFee: number; total: number }`.
  - `BorrowSlip`: `{ code, items, days, purpose, detail?, summary }`.
- **Dữ liệu mẫu (`src/features/catalog/data/equipments.ts`):** Gồm đủ 8 thiết bị bắt buộc (`Arduino Uno R3`, `Raspberry Pi 5`, `Điện thoại Android`, `Máy tính bảng` [stock = 0], `Kính VR` [stock = 1], `Máy ảnh`, `Micro thu âm`, `Máy chiếu mini`) sử dụng ảnh trong `assets/images/equipment/`.
- *(Chụp thêm E3: ảnh `types/equipment.ts`, `types/borrow.ts`, `data/equipments.ts` và 1 lỗi TypeScript cố tình tạo — ví dụ gán `category: "sensor"` hoặc `deposit: "150000"` — kèm ảnh sửa hết lỗi).*

---

## 4. Architecture (E2, E6)
```text
src/
├── app/
│   ├── _layout.tsx        # Bọc CatalogProvider + BorrowProvider quanh Stack
│   ├── index.tsx          # Route "/" -> CatalogScreen
│   ├── equipment.tsx      # Route "/equipment" -> EquipmentScreen
│   ├── slip.tsx           # Route "/slip" -> SlipScreen
│   └── result.tsx         # Route "/result" -> ResultScreen
├── components/            # 6 component tái sử dụng có typed props (ChipGroup là generic)
│   ├── AppButton.tsx
│   ├── ChipGroup.tsx
│   ├── EmptyState.tsx
│   ├── QuantityStepper.tsx
│   ├── SearchBar.tsx
│   └── SummaryRow.tsx
├── constants/
│   ├── categories.ts      # CategoryFilter & danh sách chip lọc
│   └── theme.ts           # Bảng màu, spacing, radius dùng chung (as const)
├── features/
│   ├── catalog/
│   │   ├── data/equipments.ts
│   │   ├── services/catalogService.ts
│   │   ├── hooks/useCatalog.ts
│   │   ├── components/ (CatalogBanner.tsx, EquipmentCard.tsx)
│   │   ├── CatalogContext.tsx
│   │   ├── CatalogScreen.tsx
│   │   └── EquipmentScreen.tsx
│   └── borrow/
│       ├── utils/ (borrow.ts, pricing.ts)
│       ├── services/slipService.ts
│       ├── hooks/useSlipStatus.ts
│       ├── components/ (BorrowItemRow.tsx, SlipBar.tsx, StatusTimeline.tsx)
│       ├── BorrowContext.tsx
│       ├── SlipScreen.tsx
│       └── ResultScreen.tsx
├── types/ (equipment.ts, borrow.ts)
└── utils/ (formatMoney.ts, normalizeText.ts)
```

---

## 5. Code Evidence (E4, E5, E7)
- **E4 (`src/features/borrow/utils/borrow.ts`, `pricing.ts`):** Các hàm thuần không import React (`addUnit`, `changeUnitQuantity`, `getPriceSummary`, `validateSlipInput`) luôn trả về mảng mới và dùng discriminated union (`AddUnitResult`, `SlipValidationResult`).
- **E5 (`src/features/catalog/hooks/useCatalog.ts`, `src/features/borrow/hooks/useSlipStatus.ts`):**
  - `useCatalog` dùng cờ `isActive` và cleanup `() => { isActive = false; }` để tránh dữ liệu tải trễ ghi đè state mới.
  - `useSlipStatus` dùng `setInterval` chuyển trạng thái mỗi 3 giây và trả cleanup `() => clearInterval(id)`.
- **E6 (`BorrowContext.tsx`, `CatalogContext.tsx`):** Chia sẻ `items`, `lastSlip`, `selectedEquipment` giữa các route qua `useBorrow()` và `useCatalogContext()`.
- **E7 (`src/components/ChipGroup.tsx` và nơi gọi):** Generic component `ChipGroup<T extends string>` dùng chung cho lọc nhóm ở `CatalogScreen` (`CategoryFilter`) và chọn mục đích ở `SlipScreen` (`Purpose`).

---

## 6. Running Evidence (E8, E9)
- **E8:** Chụp màn hình app ở các trạng thái: Loading, Error (`SIMULATE_CATALOG_ERROR = true`), Danh sách 8 thiết bị, Tìm `may anh`, Lọc `Còn máy`, Chi tiết (thường + hết máy + chạm giới hạn), Phiếu mượn (Đồ án/Môn học/Sự kiện lỗi 9 ký tự), Đang gửi, Kết quả (3 trạng thái).
- **E9:** Chụp terminal chạy `npx tsc --noEmit` không có lỗi + chụp truy cập trực tiếp `/result` khi `lastSlip === null` tự redirect về `/`.

---

## 7. Test Cases (E10: TC01–TC14)

| TC | Thao tác | Kết quả mong đợi | Actual | Kết quả |
|---|---|---|---|---|
| TC01 | Mở app | Loading rồi đủ 8 thiết bị | | |
| TC02 | Giả lập lỗi, bấm Thử lại | Báo lỗi rồi tải lại | | |
| TC03 | Tìm `may anh` | Hiện `Máy ảnh` | | |
| TC04 | Lọc `Còn máy` | 7 thiết bị, không có `Máy tính bảng` | | |
| TC05 | Mở `Máy tính bảng` | Nút Thêm khóa, báo `Hết máy` | | |
| TC06 | Thêm Arduino 3 lần | Dừng ở 2, báo lý do | | |
| TC07 | Thêm Kính VR 2 lần | Dừng ở 1 | | |
| TC08 | Phiếu đã có 4 chiếc, thêm nữa | Không thêm được | | |
| TC09 | 2 Arduino, 3 ngày, Đồ án | Cọc 300.000đ, phí 30.000đ, tổng 330.000đ | | |
| TC10 | Như TC09, Môn học | Phí 0đ, tổng 300.000đ | | |
| TC11 | Sự kiện, mô tả 9 và 10 ký tự | Báo lỗi / gửi được | | |
| TC12 | Bấm Gửi nhiều lần | Chỉ một phiếu, nút khóa | | |
| TC13 | Gửi thành công | Có mã, đủ 3 trạng thái, phiếu đang lập được xóa | | |
| TC14 | Mở `/result` khi chưa có phiếu | Về danh sách (`/`) | | |

---

## 8. Problem Solving

### 2.1. Bấm Thêm nhưng thẻ không đổi số
- **Nguyên nhân:** Việc viết `item.quantity++` rồi trả lại chính mảng `items` là sửa trực tiếp (mutate) object và giữ nguyên tham chiếu mảng cũ. React so sánh tham chiếu (`Object.is(prev, next)`) thấy `items` vẫn là mảng cũ nên bỏ qua không re-render.
- **File ảnh hưởng:** `src/features/borrow/utils/borrow.ts`, `src/features/borrow/BorrowContext.tsx`.
- **Cách sửa:** Trả về mảng mới bằng spread `[...items, ...]` và `items.map(...)` tạo object mới:
```ts
return {
  ok: true,
  items: items.map((item) =>
    item.equipment.id === equipment.id
      ? { ...item, quantity: item.quantity + 1 }
      : item
  ),
};
```
- **Cách kiểm thử:** Thêm `Arduino Uno R3` trong `EquipmentScreen`, quay lại `CatalogScreen` kiểm tra badge số lượng trên `EquipmentCard` và `SlipBar` tăng ngay (TC06).

### 2.2. Bấm nhanh hai lần chỉ tăng một
- **Nguyên nhân:** Gọi `setItems(addUnit(items, equipment))` hai lần trong cùng một handler khiến cả hai lần đều đọc cùng giá trị `items` cũ (stale closure) trước khi React render lại, nên lần gọi sau ghi đè kết quả lần trước.
- **File ảnh hưởng:** `src/features/borrow/BorrowContext.tsx`.
- **Cách sửa:** Dùng functional update để luôn nhận `current` mới nhất trong hàng đợi cập nhật state:
```ts
setItems((current) => {
  const next = addUnit(current, equipment);
  return next.ok ? next.items : current;
});
```
- **Cách kiểm thử:** Gọi `addEquipment` hai lần liên tiếp trong cùng handler hoặc bấm nhanh liên tiếp và xác nhận số lượng tăng đúng 2 (tối đa 2 theo BR-02).

### 2.3. Phí dịch vụ không cập nhật
- **Nguyên nhân:** Lưu `fee` trong `useState` riêng và chỉ tính lại khi bấm một nút sẽ làm state bị lệch (out of sync) mỗi khi người dùng đổi `days`, `purpose` hoặc số lượng thiết bị.
- **File ảnh hưởng:** `src/features/borrow/SlipScreen.tsx`, `src/features/borrow/utils/pricing.ts`.
- **Cách sửa:** Xóa state dư thừa và tính trực tiếp `summary` như derived data trong lúc render:
```ts
const summary = getPriceSummary(items, days, purpose);
```
- **Cách kiểm thử:** Chọn 2 Arduino, tăng ngày lên 3 và đổi giữa `Đồ án` (phí `30.000đ`) sang `Môn học` (phí `0đ`) để kiểm tra bảng tiền cập nhật tức thì (TC09, TC10).

### 2.4. Trạng thái phiếu nhảy ngày càng nhanh
- **Nguyên nhân:** `useEffect` không có dependency array sẽ chạy lại sau mỗi lần render; không trả về hàm cleanup `clearInterval` làm các timer cũ không bị hủy mà chạy chồng chéo lên nhau, khiến trạng thái nhảy ngày càng nhanh và rò rỉ bộ nhớ khi rời màn hình.
- **File ảnh hưởng:** `src/features/borrow/hooks/useSlipStatus.ts`.
- **Cách sửa:** Truyền dependency `[isDone, intervalMs]`, dừng tạo timer khi `isDone === true` và trả cleanup hủy interval:
```ts
useEffect(() => {
  if (isDone) return;
  const id = setInterval(() => {
    setStepIndex((current) => Math.min(current + 1, SLIP_STATUS_STEPS.length - 1));
  }, intervalMs);
  return () => clearInterval(id);
}, [isDone, intervalMs]);
```
- **Cách kiểm thử:** Mở `ResultScreen`, quan sát trạng thái chuyển đều mỗi 3 giây (`Chờ duyệt` → `Đã duyệt` → `Sẵn sàng nhận máy`) rồi dừng hẳn; bấm `Về danh sách` và kiểm tra không có cảnh báo timer chạy ngầm (TC13).

### 2.5. Kết quả tải về trễ ghi đè dữ liệu mới
- **Nguyên nhân:** Khi bấm `Thử lại` hai lần liên tiếp, hai Promise bất đồng bộ chạy song song. Nếu Promise lần 1 hoàn thành sau Promise lần 2, nó sẽ gọi `setEquipments` / `setError` ghi đè kết quả mới hơn (race condition).
- **File ảnh hưởng:** `src/features/catalog/hooks/useCatalog.ts`.
- **Cách sửa:** Dùng cờ cục bộ `let isActive = true;` trong `useEffect` và đặt `isActive = false` trong hàm cleanup; chỉ cập nhật state khi `if (isActive)` còn đúng:
```ts
useEffect(() => {
  let isActive = true;
  async function load() {
    try {
      const data = await fetchEquipments();
      if (isActive) setEquipments(data);
    } catch (e: unknown) {
      if (isActive) setError(e instanceof Error ? e.message : "Đã xảy ra lỗi.");
    } finally {
      if (isActive) setIsLoading(false);
    }
  }
  load();
  return () => { isActive = false; };
}, [attempt]);
```
- **Cách kiểm thử:** Bấm `Thử lại` nhanh nhiều lần hoặc unmount màn hình trong khi đang loading; dữ liệu cũ không ghi đè state mới (TC02).

### 2.6. Lỗi `Type 'null' is not assignable`
- **Nguyên nhân:** Trong TypeScript Strict Mode, `selectedEquipment` có kiểu `Equipment | null` nên trình biên dịch cấm đọc trực tiếp `selectedEquipment.name` khi chưa thu hẹp kiểu (`null` check).
- **File ảnh hưởng:** `src/features/catalog/EquipmentScreen.tsx` (và `ResultScreen.tsx` với `lastSlip: BorrowSlip | null`).
- **So sánh và lựa chọn:**
  - Dùng `!` (`selectedEquipment!.name`): ép kiểu nguy hiểm, dễ crash runtime nếu truy cập trực tiếp route khi state đang `null`.
  - Dùng `?.` (`selectedEquipment?.name`): chỉ tránh crash tại từng dòng nhưng vẫn render giao diện rỗng/lỗi lạc.
  - **Chọn return sớm (`<Redirect href="/" />`):** Sau tất cả các hook, kiểm tra `if (selectedEquipment === null) return <Redirect href="/" />;`. TypeScript tự narrow `selectedEquipment` thành `Equipment`, đồng thời bảo vệ route khi chưa chọn thiết bị:
```ts
if (selectedEquipment === null) {
  return <Redirect href="/" />;
}
const equipment = selectedEquipment; // Kiểu chắc chắn là Equipment
```
- **Cách kiểm thử:** Chạy `npx tsc --noEmit` không lỗi và truy cập trực tiếp `/equipment` hoặc `/result` khi state là `null` để xác nhận tự chuyển về `/` (TC14).

### 2.7. Lưới hai cột bị lệch
- **Nguyên nhân:** Khi dùng `FlatList` với `numColumns={2}`, nếu đặt `flex: 1` trên từng thẻ (`EquipmentCard`), ở hàng cuối chỉ có 1 phần tử (như khi lọc nhóm còn 3 thiết bị), phần tử lẻ đó sẽ tự giãn chiếm toàn bộ 100% chiều ngang hàng.
- **File ảnh hưởng:** `src/features/catalog/CatalogScreen.tsx`, `src/features/catalog/components/EquipmentCard.tsx`.
- **Cách sửa:** Bỏ `flex: 1` trên thẻ, đặt `width: "48.5%"` ở `EquipmentCard` kết hợp `columnWrapperStyle={{ justifyContent: "space-between" }}` trên `FlatList`:
```ts
columnWrapper: { justifyContent: "space-between" }, // CatalogScreen.tsx
card: { width: "48.5%", ... },                      // EquipmentCard.tsx
```
- **Cách kiểm thử:** Lọc nhóm `Di động, VR` hoặc `Ảnh, âm thanh` (đều có 3 thiết bị), quan sát thẻ thứ 3 nằm gọn bên trái đúng kích thước 1 cột.

### 2.8. Nút cuối bị thanh phiếu che
- **Nguyên nhân:** `SlipBar` dùng `position: "absolute"` nổi đè lên góc dưới màn hình nên khi cuộn xuống tận đáy `FlatList`, phần cuối của hàng thiết bị cuối cùng bị thanh `SlipBar` che khuất.
- **File ảnh hưởng:** `src/features/catalog/CatalogScreen.tsx`, `src/features/borrow/components/SlipBar.tsx`.
- **Cách sửa:** Thêm `paddingBottom: 112` vào `contentContainerStyle` của `FlatList` để tạo khoảng trống cuộn qua khỏi chiều cao của `SlipBar`:
```ts
list: {
  padding: theme.spacing.lg,
  gap: theme.spacing.md,
  paddingBottom: 112,
},
```
- **Cách kiểm thử:** Chọn ít nhất 1 thiết bị để `SlipBar` xuất hiện, cuộn `CatalogScreen` xuống cuối danh sách và kiểm tra vẫn đọc/bấm được hoàn toàn thẻ cuối.

---

## 9. Câu hỏi phỏng vấn giả định

| # | Câu hỏi | Trả lời (liên hệ CampusGear) |
|---|---|---|
| 1 | `interface` và `type` khác nhau thế nào? Bạn chọn gì cho `Equipment`? | `interface` dùng để mô tả cấu trúc object và hỗ trợ mở rộng bằng `extends` hoặc declaration merging; `type` linh hoạt hơn vì khai báo được union, tuple, function type. Trong `src/types/equipment.ts`, tôi dùng `interface` cho `Equipment` vì đây là entity object chính, còn dùng `type` cho `EquipmentCategory` và `BorrowItem`. |
| 2 | Union literal tốt hơn `string` ở điểm nào? | Union literal giới hạn tập giá trị hợp lệ ngay lúc compile-time, tránh lỗi gõ sai chính tả hoặc giá trị ngoài nghiệp vụ. Ví dụ `Purpose = "course" | "project" | "event"` và `EquipmentCategory = "board" | "mobile" | "media"` giúp `npx tsc --noEmit` bắt lỗi ngay nếu truyền sai chuỗi. |
| 3 | Optional property khác thuộc tính có kiểu `T \| undefined` ra sao khi khởi tạo object? | Với `accessories?: string` trong `Equipment`, ta có thể bỏ qua hoàn toàn khóa `accessories` khi khai báo object (như mục `Máy chiếu mini` trong `equipments.ts`). Ngược lại, `accessories: string \| undefined` bắt buộc phải ghi rõ khóa `accessories: undefined` khi tạo object. |
| 4 | `unknown` khác `any` thế nào trong `catch`? | `any` tắt toàn bộ kiểm tra kiểu nên có thể gọi `e.message` ngay dù `e` không phải `Error`, dễ gây crash runtime. `unknown` trong `catch (e: unknown)` ở `useCatalog.ts` và `SlipScreen.tsx` buộc phải kiểm tra `e instanceof Error` trước khi đọc `e.message`, đảm bảo an toàn kiểu. |
| 5 | Type narrowing là gì? Cho ví dụ trong project. | Type narrowing là quá trình thu hẹp kiểu rộng thành kiểu cụ thể hơn thông qua kiểm tra điều kiện. Trong `EquipmentScreen.tsx`, sau lệnh `if (selectedEquipment === null) return <Redirect href="/" />;`, TypeScript thu hẹp `selectedEquipment` từ `Equipment \| null` xuống còn `Equipment`; tương tự `AddUnitResult` kiểm tra `if (!result.ok)` để truy cập `result.reason`. |
| 6 | Generic component giải quyết việc gì trong `ChipGroup`? | `ChipGroup<T extends string>` giữ nguyên kiểu union hẹp của mảng `options` truyền vào và trả đúng kiểu `T` cho callback `onSelect`. Nhờ vậy một component dùng chung được cho cả `CategoryFilter` ở `CatalogScreen` lẫn `Purpose` ở `SlipScreen` mà không phải ép kiểu hay viết trùng code. |
| 7 | `props` và `state` khác nhau thế nào? | `props` là dữ liệu/callback từ cha truyền xuống con và chỉ đọc (read-only), như `equipment` và `selectedCount` của `EquipmentCard`. `state` là dữ liệu nội bộ do component hoặc Context sở hữu và có thể thay đổi theo tương tác, như `keyword`, `category` trong `CatalogScreen` hay `items` trong `BorrowContext`. |
| 8 | One-way data flow là gì? Component con báo sự kiện cho cha bằng cách nào? | One-way data flow nghĩa là dữ liệu đi một chiều từ trên xuống dưới qua props, còn component con không tự sửa dữ liệu cha. Khi người dùng thao tác, con gọi callback prop được cha truyền xuống, ví dụ `EquipmentCard` gọi `onPress(equipment)` hoặc `BorrowItemRow` gọi `onChange(id, delta)`. |
| 9 | Vì sao không sửa trực tiếp mảng state? | React kiểm tra thay đổi state bằng so sánh tham chiếu; nếu dùng `.push()` hay `item.quantity++` trên mảng cũ thì tham chiếu không đổi nên UI không re-render. Trong `borrow.ts`, mọi hàm đều trả mảng mới qua spread/`map`/`filter` để React nhận biết thay đổi chính xác. |
| 10 | Khi nào cần functional update? | Cần dùng `setState((current) => ...)` khi state mới phụ thuộc vào state trước đó, đặc biệt khi có nhiều cập nhật liên tiếp trong cùng một event hoặc trong timer `setInterval`. Trong CampusGear, `BorrowContext.addEquipment` và `useSlipStatus` đều dùng functional update để không bị stale state. |
| 11 | Derived data là gì? Nêu hai ví dụ. | Derived data là giá trị tính toán trực tiếp từ state/props hiện có thay vì lưu thêm state riêng, giúp tránh dữ liệu bị lệch nhau. Hai ví dụ trong CampusGear: `totalUnits` và `depositTotal` tính từ `items` trong `BorrowContext`, và `summary` (`depositTotal`, `serviceFee`, `total`) tính từ `items`, `days`, `purpose` trong `SlipScreen`. |
| 12 | `useEffect` chạy khi nào? Dependency rỗng khác không có dependency ra sao? | `useEffect` chạy sau khi React render xong UI lên màn hình. Mảng dependency rỗng `[]` chỉ chạy 1 lần lúc mount (và cleanup khi unmount), còn không truyền mảng dependency thì effect chạy lại sau *mọi* lần re-render; trong `useCatalog` tôi dùng `[attempt]` để chạy lại đúng lúc mount và khi bấm `Thử lại`. |
| 13 | Cleanup chạy ở những thời điểm nào? | Hàm cleanup trả về từ `useEffect` chạy ở hai thời điểm: trước khi effect chạy lại ở lần render kế tiếp có dependency thay đổi, và khi component unmount khỏi màn hình. Ví dụ `useSlipStatus` gọi `clearInterval(id)` khi `isDone` đổi hoặc khi rời `ResultScreen`, còn `useCatalog` đặt `isActive = false` khi `attempt` đổi hoặc unmount. |
| 14 | Rules of Hooks gồm gì? Vì sao return sớm phải đặt sau hook? | Rules of Hooks gồm hai quy tắc: chỉ gọi hook ở top-level (không đặt trong `if`, vòng lặp, hàm lồng nhau) và chỉ gọi trong React function component hoặc custom hook. React dựa vào thứ tự gọi hook cố định giữa các lần render, nên ở `EquipmentScreen` và `ResultScreen` các hook như `useBorrow`, `useState`, `useSlipStatus` phải đặt trước lệnh `if (...) return <Redirect />`. |
| 15 | Custom hook khác hàm thường thế nào? | Custom hook có tên bắt đầu bằng `use` (như `useCatalog`, `useSlipStatus`) và được phép gọi các React hook bên trong (`useState`, `useEffect`, `useCallback`), còn hàm thuần như `addUnit` trong `borrow.ts` không dùng hook và không gắn với vòng đời component. Custom hook giúp tách logic stateful/effect khỏi JSX để screen gọn và dễ tái sử dụng. |
| 16 | `useMemo` và `useCallback` dùng để làm gì? Khi nào không cần? | `useMemo` ghi nhớ kết quả tính toán đắt tiền theo dependency, còn `useCallback` giữ ổn định tham chiếu hàm giữa các lần render. Trong `CatalogScreen`, `useMemo` dùng để lọc `visibleEquipments` khi `equipments`, `keyword` hoặc `category` đổi; với các phép tính nhỏ đơn giản (như cộng vài số ở `SummaryRow`) hoặc khi đã bật React Compiler thì không cần lạm dụng tránh tăng độ phức tạp. |
| 17 | `FlatList` khác `ScrollView + map` thế nào? | `ScrollView + map` render toàn bộ phần tử cùng lúc ngay từ đầu nên dễ tốn bộ nhớ nếu danh sách dài. `FlatList` chỉ render các phần tử gần vùng nhìn thấy (virtualization), hỗ trợ `numColumns`, `ListHeaderComponent`, `ListEmptyComponent` như ở `CatalogScreen` và `SlipScreen`. |
| 18 | `key` ổn định quan trọng ra sao khi lọc danh sách? | React dựa vào `key` để nhận diện đúng từng phần tử khi thứ tự hoặc số lượng thay đổi do lọc/tìm kiếm. Dùng `item.id` ổn định trong `keyExtractor={(item) => item.id}` giúp React tái sử dụng đúng thẻ thay vì dùng `index` gây gán nhầm trạng thái hoặc re-render sai phần tử. |
| 19 | Trong React Native, `flexDirection` mặc định là gì? Khác web ở đâu? | Trong React Native, mọi `View` mặc định là flex container với `flexDirection: "column"` (xếp dọc). Điều này ngược với CSS trên web nơi `display: flex` có mặc định là `row`; vì vậy các hàng ngang như `BorrowItemRow` hay `SlipBar` phải khai báo rõ `flexDirection: "row"`. |
| 20 | Shadow trên iOS và Android khác nhau thế nào? | iOS dùng bộ thuộc tính `shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffset`, trong khi Android dùng `elevation`. Trong `EquipmentCard.tsx` và `SlipBar.tsx`, tôi khai báo cả hai nhóm thuộc tính trong `StyleSheet.create` để đổ bóng đồng nhất trên cả hai nền tảng. |

### 9.1. Code Interview — Tìm lỗi và đề xuất sửa

**A)**
```ts
useEffect(async () => {
  const data = await fetchEquipment();
  setEquipment(data);
}, []);
```
- **Vì sao không nên truyền hàm `async`:** Hàm `async` luôn trả về một `Promise`, trong khi `useEffect` chỉ chấp nhận không trả về gì (`undefined`) hoặc trả về một hàm cleanup đồng bộ (`() => void`). TypeScript sẽ báo lỗi kiểu và React không thể chạy cleanup đúng cách.
- **Sửa lại có cleanup:**
```ts
useEffect(() => {
  let isActive = true;
  async function load() {
    const data = await fetchEquipment();
    if (isActive) setEquipment(data);
  }
  load();
  return () => {
    isActive = false;
  };
}, []);
```

**B)**
```tsx
const [purpose, setPurpose] = useState("course");
<ChipGroup options={PURPOSES} selected={purpose} onSelect={setPurpose} />
```
- **Vì sao TypeScript báo lỗi:** Vì không truyền kiểu generic cho `useState("course")`, TypeScript suy luận `purpose` có kiểu `string` chung chung và `setPurpose` nhận `string`. Trong khi đó `PURPOSES` có kiểu `Purpose` hẹp hơn (`"course" | "project" | "event"`), nên `ChipGroup` suy ra `T = Purpose` và báo lỗi `setPurpose` không khớp kiểu `(value: Purpose) => void`.
- **Sửa bằng một thay đổi nhỏ:**
```tsx
const [purpose, setPurpose] = useState<Purpose>("course");
```

**C)**
```tsx
if (selected === null) return null;
const [days, setDays] = useState(1);
```
- **Vi phạm quy tắc nào:** Vi phạm **Rules of Hooks** — gọi hook `useState` sau câu lệnh điều kiện `return` sớm.
- **Lỗi xuất hiện khi nào:** Khi render lần đầu `selected` đang `null` (chỉ có số hook trước `return`), sau đó `selected` chuyển sang khác `null` làm `useState(1)` được gọi thêm; số lượng hook giữa hai lần render khác nhau nên React ném lỗi runtime `"Rendered more hooks than during the previous render"` (hoặc `"Rendered fewer hooks..."` theo chiều ngược lại).

**D)**
```tsx
<Pressable onPress={add(equipment)}>
  <Text>Thêm</Text>
</Pressable>
```
- **Hàm `add` chạy lúc nào:** Hàm `add(equipment)` bị **gọi ngay lập tức trong lúc render** thay vì lúc người dùng bấm nút, rồi giá trị trả về của `add` mới được gán cho `onPress` (dễ gây vòng lặp re-render nếu `add` gọi `setState`, hoặc `onPress` không hoạt động).
- **Sửa lại:** Truyền một arrow function (hoặc callback) cho `onPress`:
```tsx
<Pressable onPress={() => add(equipment)}>
  <Text>Thêm</Text>
</Pressable>
```

---

## 10. Self-check
- **Đã hoàn thành:** Đủ 4 màn hình CampusGear, FR-01 đến FR-10, BR-01 đến BR-09, 6+ component tái sử dụng (gồm generic `ChipGroup<T>`), custom hooks có cleanup (`useCatalog`, `useSlipStatus`), `npx tsc --noEmit` pass 0 lỗi, logic rules đã kiểm thử pass.
- **Chưa làm / Hạn chế:** Dữ liệu mẫu local (chưa nối API/database thật), trạng thái phiếu là giả lập bằng timer local, phiếu đang lập lưu trong bộ nhớ (mất khi reload app).
- **Phần mở rộng:** Tạo discriminated union `AddUnitResult` và `SlipValidationResult` để báo lý do cụ thể khi vi phạm quy tắc; dùng `submittingRef` kết hợp `isSubmitting` khóa bấm gửi lặp; dùng `View + Image` với `StyleSheet.absoluteFill` thay cho `ImageBackground` (tránh cảnh báo deprecated trên SDK 58).
- **Link repository GitHub:** `[Điền link repo của bạn sau khi push lên GitHub]`
