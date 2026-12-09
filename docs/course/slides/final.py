"""AI26C0062 - WattPrint - Final: rebuild with `uv run final.py`."""
# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2"]
# ///
from lib import HERE, Deck, P, R, cell

def slide01(d):
    d.slide(notes='Giữ toàn bộ nội dung, vị trí, cỡ chữ, khoảng cách và khối nền của slide mở đầu bản gốc. Chỉ thay ảnh điện thoại trong vùng ảnh bên phải bằng Tổng quan và Wappi trên webapp dark theme. Wappi lấy từ wappi.avatar.json và renderer avatar-core của chính dự án.')
    d.text(86, 38, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', font='Geist SemiBold'), line=24.78))
    d.pic('logo-ai26.png', 1571.5757, 27, 150.9711, 46, alt='logo-ai26.png')
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812, alt='logo-ptit.png')
    d.pic('logo-ript.png', 1810, 27, 46, 46, alt='logo-ript.png')
    d.text(80, 250, 1020, 180.5312,
           P(R('WattPrint', 114.75, '16392C', font='Geist SemiBold', spacing=-5.25, kern=0), line=135.41))
    d.text(91, 470, 979.2, 108.5312,
           P(R('Hệ thống theo dõi tiêu thụ thiết bị và', 34.5, '16392C'), line=40.71),
           P(R('Trợ lý năng lượng cá nhân hóa cho gia đình', 34.5, '16392C'), line=40.71))
    d.text(94, 720, 918, 36.5782,
           P(R('Đội thi: PTIT.UDU.S4U', 23.25, '278453', font='Geist SemiBold'), line=27.44))
    d.pic('t-ng-quan-webapp-l-p-d-i.png', 1146, 306, 620, 348.5053, geom='roundRect', adj=[('adj', 4591)], alt='Tổng quan webapp, lớp dưới', line=('F0F7EF', 3))
    d.pic('wappi-tr-ng-th-i-m-i-m-ch-a-c-.png', 1356, 506, 462, 260.6154, geom='roundRect', adj=[('adj', 6139)], alt='Wappi ở trạng thái mới mở, chưa có cuộc trò chuyện, lớp trên', line=('F0F7EF', 3), crop={'b': 42105})


def slide02(d):
    d.slide(notes='# Slide 2 - Bài toán\n- Tiêu đề: Thông tin rõ ràng hơn có thể giúp người dung chủ động thay đổi hành vi tiết kiệm điện\n- Nội dung:\n\t- Một thí nghiệm trên 45.000 hộ dân Việt Nam chia thành các nhóm được xem thông tin ước tính hóa đơn tiêu thụ theo ngày, giúp họ chủ động giảm tiêu thụ so với cùng kỳ của nhóm không được xem. Điều đó cho thấy rằng chỉ cần thông tin đơn giản cũng có thể là cú huých giúp người dùng chủ động hơn trong việc tiết kiệm năng lượng [1].\n\t- Một nghiên cứu ở Mỹ cho thấy người dùng đoán thấp điện năng của các thiết bị khoảng 2,8 lần, và đoán thấp nhiều nhất ở những thiết bị tốn điện nhất [2]. Họ khó biết nên tiết kiệm ở đâu.\n\t- EVN gần đây cũng đã cung cấp công cụ mới để theo dõi điện năng, song chỉ ngưng lại ở việc cung cấp con số tiêu thụ tổng của hộ trong ngày [3]. Nếu người dùng có cái nhìn chi tiết hơn về tiêu thụ của từng thiết bị trong gia đình, họ có thể chủ động hơn trong việc tiết kiệm đúng thiết bị thay vì chỉ dựa trên những lời khuyên chung hay phỏng đoán.\n\t- Để người dùng theo dõi được chi tiết từng thiết bị, họ cần chi ra số tiền ước tính ít nhất từ 4 đến 10 triệu đồng với trung bình một hộ muốn theo dõi 10 điểm đo, và cần tự lắp đặt, kết nối các thiết bị [4][5].\n- Vậy câu hỏi đặt ra: Có cách nào ước tính điện năng từng thiết bị với chi phí thấp hơn nhiều không?\n- Nguồn:\n1. Ta, C. (2025). _Usage information to save electricity in Vietnam_. IGC. [https://www.theigc.org/blogs/usage-information-vietnam-save-electricity](https://www.theigc.org/blogs/usage-information-vietnam-save-electricity)\n2. Attari, S. Z. et al. (2010). Public perceptions of energy consumption and savings. _PNAS_. [https://pmc.ncbi.nlm.nih.gov/articles/PMC2941272/](https://pmc.ncbi.nlm.nih.gov/articles/PMC2941272/)\n3. Báo Sài Gòn Giải Phóng (2026, 22/06). Tra cứu tiền điện hằng ngày trên app dùng chung của EVN. [https://www.sggp.org.vn/tra-cuu-tien-dien-hang-ngay-tren-app-dung-chung-cua-evn-post858550.html](https://www.sggp.org.vn/tra-cuu-tien-dien-hang-ngay-tren-app-dung-chung-cua-evn-post858550.html)\n4. Tuya.vn. Ổ cắm WiFi đo điện TC1, 235.000 đ. [https://tuya.vn/o-cam-c-smart-series-wifi-cong-suat-lon-16a-tuya-tc1-p40701967.html](https://tuya.vn/o-cam-c-smart-series-wifi-cong-suat-lon-16a-tuya-tc1-p40701967.html)\n5. Home Assistant. Home Assistant Green, 199 USD. [https://www.home-assistant.io/green/](https://www.home-assistant.io/green/)')
    d.text(86, 38, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', font='Geist SemiBold'), line=24.78))
    d.pic('logo-ai26.png', 1571.5757, 27, 150.9711, 46, alt='logo-ai26.png')
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812, alt='logo-ptit.png')
    d.pic('logo-ript.png', 1810, 27, 46, 46, alt='logo-ript.png')
    d.text(86, 112, 1785, 148.6563,
           P(R('Thông tin rõ ràng hơn có thể giúp người dùng chủ động', 47.25, '16392C', font='Geist SemiBold', spacing=-1.27, kern=0), line=55.76),
           P(R('thay đổi hành vi tiết kiệm điện', 47.25, '16392C', font='Geist SemiBold', spacing=-1.27, kern=0), line=55.76))
    d.shape(86, 285, 1748, 2, fill='CBDACE', anchor='ctr', inset=False)
    d.text(86, 318, 479.4, 99.1094,
           P(R('45.000', 63, '278453', font='Geist SemiBold', spacing=-2.25, kern=0), line=74.34))
    d.text(90, 424, 479.4, 31.8594,
           P(R('hộ dân Việt Nam [1]', 20.25, '16392C', font='Geist SemiBold'), line=23.9))
    d.text(90, 466, 479.4, 92.0156,
           P(R('Nhóm được xem ước tính hóa đơn theo ngày chủ động giảm tiêu thụ so với cùng kỳ của nhóm không được xem.', 19.5, '526B5E'), line=23.01))
    d.text(86, 600, 479.4, 84.9532,
           P(R('2,8 lần', 54, '278453', font='Geist SemiBold', spacing=-1.5, kern=0), line=63.72))
    d.text(90, 694, 479.4, 92.0156,
           P(R('Người dùng ở Mỹ đoán thấp điện năng của thiết bị khoảng 2,8 lần, thiết bị càng tốn điện càng đoán thấp [2]', 19.5, '526B5E'), line=23.01))
    d.shape(590, 325, 1, 500, fill='CBDACE', anchor='ctr', inset=False)
    d.text(630, 322, 428.4, 34.2188,
           P(R('EVN App chỉ có thông tin tổng', 21.75, '16392C', font='Geist SemiBold'), line=25.67))
    d.pic('evn-app.png', 630, 378, 380, 380, alt='evn-app.png')
    d.text(630, 772, 426.2, 51.9062,
           P(R('EVN CSKH chỉ cho xem tổng tiêu thụ của hộ trong ngày [3]', 16.5, '526B5E'), line=19.47))
    d.shape(1065, 325, 1, 500, fill='CBDACE', anchor='ctr', inset=False)
    d.text(1105, 322, 744.6, 34.2188,
           P(R('Muốn theo dõi từng thiết bị phải tự thiết lập', 21.75, '16392C', font='Geist SemiBold'), line=25.67))
    d.shape(1130, 405, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1140, 417, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1140, 426, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1200, 405, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1210, 417, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1210, 426, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1270, 405, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1280, 417, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1280, 426, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1340, 405, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1350, 417, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1350, 426, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1410, 405, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1420, 417, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1420, 426, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1130, 475, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1140, 487, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1140, 496, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1200, 475, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1210, 487, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1210, 496, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1270, 475, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1280, 487, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1280, 496, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1340, 475, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1350, 487, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1350, 496, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1410, 475, 41, 41, geom='roundRect', adj=[('adj', 50000)], fill='FFFFFF', line=('278453', 2), anchor='ctr', inset=False)
    d.shape(1420, 487, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.shape(1420, 496, 21, 2, fill='278453', anchor='ctr', inset=False)
    d.text(1505, 418, 326.4, 44.8281,
           P(R('10 điểm đo', 28.5, '278453', font='Geist SemiBold'), line=33.63))
    d.text(1508, 483, 306, 61.3437,
           P(R('trung bình', 19.5, '526B5E'), line=23.01),
           P(R('mỗi hộ', 19.5, '526B5E'), line=23.01))
    d.text(1105, 620, 744.6, 75.5156,
           P(R('4-10 triệu đồng', 48, '278453', font='Geist SemiBold', spacing=-1.5, kern=0), line=56.64))
    d.text(1105, 712, 744.6, 61.3437,
           P(R('Chi phí tối thiểu, chưa kể phải tự lắp đặt', 19.5, '526B5E'), line=23.01),
           P(R('và kết nối các thiết bị [4][5]', 19.5, '526B5E'), line=23.01))
    d.shape(86, 862, 1748, 2, fill='278453', anchor='ctr', inset=False)
    d.text(86, 880, 1782.96, 75.5001,
           P(R('Vậy câu hỏi đặt ra:', 24, '16392C', font='Geist SemiBold'), line=28.32),
           P(R('Có cách nào ước tính điện năng từng thiết bị với chi phí thấp hơn nhiều không?', 24, '16392C', font='Geist SemiBold'), line=28.32))
    d.text(86, 998, 1782.96, 20.8906,
           P(R('[1] Ta, IGC, 2025. [2] Attari et al., PNAS, 2010. [3] SGGP, 22/06/2026, Tra cứu tiền điện hằng ngày trên app dùng chung của EVN. [4] Tuya.vn, ổ cắm TC1. [5] Home Assistant Green.', 14.25, '526B5E'), line=15.68))


def slide03(d):
    d.slide(notes='Giữ bố cục và các khối chức năng của slide gốc, cập nhật cho web app và Wappi hiện tại. Worker đã tích hợp mô hình chung 2Stage theo trạng thái đã chốt cho deck. Wappi có 17 công cụ, Text2SQL theo nhà, RAG và giọng nói. Dữ liệu demo là bộ công khai phát lại. Tín hiệu trong sơ đồ là minh họa.')
    d.text(86, 38, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', font='Geist SemiBold'), line=24.78))
    d.pic('logo-ai26.png', 1571.5757, 27, 150.9711, 46, alt='logo-ai26.png')
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812, alt='logo-ptit.png')
    d.pic('logo-ript.png', 1810, 27, 46, 46, alt='logo-ript.png')
    d.text(86, 112, 1785, 132.1562,
           P(R('WattPrint giúp hộ hiểu điện từng thiết bị và chọn việc tiết kiệm,', 42, '16392C', font='Geist SemiBold', spacing=-1.27, kern=0), line=49.56),
           P(R('từ dữ liệu điện tổng trên web app và trợ lý Wappi', 42, '16392C', font='Geist SemiBold', spacing=-1.27, kern=0), line=49.56))
    d.text(86, 262, 1782.96, 28.3125,
           P(R('Nhóm xây chu trình theo dõi, giải thích, lập kế hoạch và đo lại kết quả. Sản phẩm hiện có 04 nhà demo trên dữ liệu công khai.', 18, '526B5E'), line=21.24))
    d.shape(86, 308, 760, 332, geom='roundRect', adj=[('adj', 7229)], fill='F1F7EF', anchor='ctr', inset=False)
    d.shape(110, 324, 52, 52, geom='roundRect', adj=[('adj', 50000)], fill='DFECDD', anchor='ctr', inset=False)
    d.pic('icon-brain-circuit-g.png', 122, 336, 28, 28, alt='icon-brain-circuit-g.png')
    d.text(176, 326, 571.2, 30.6719,
           P(R('NILM theo thiết bị', 19.5, '16392C', font='Geist SemiBold'), line=23.01))
    d.text(176, 360, 571.2, 22.4063,
           P(R('Ước tính từ công suất điện tổng', 14.25, '526B5E'), line=16.82))
    d.shape(112, 396, 8, 8, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(134, 388, 703.8, 24.7657,
           P(R('NILM ước tính điện từng thiết bị, kèm độ tin cậy và phần Khác', 15.75, '16392C'), line=18.59))
    d.shape(112, 429, 8, 8, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(134, 421, 703.8, 24.7657,
           P(R('Worker đã tích hợp mô hình chung 2Stage.', 15.75, '16392C'), line=18.59))
    d.shape(110, 480, 30, 30, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.pic('icon-gauge-w.png', 117, 487, 16, 16, alt='icon-gauge-w.png')
    d.text(148, 484, 265.2, 20.0468,
           P(R('Aptomat: tín hiệu tổng', 12.75, '526B5E', font='Geist SemiBold'), line=15.04))
    d.pic('sig-agg.png', 110, 518.875, 300, 56.25, alt='sig-agg.png')
    d.pic('icon-arrow-right-g.png', 432, 518, 34, 34, alt='icon-arrow-right-g.png')
    d.text(424, 558, 102, 33.0313,
           P(R('AI NILM', 10.5, '278453', font='Geist SemiBold'), line=12.39),
           P(R('tách ngược', 10.5, '278453', font='Geist SemiBold'), line=12.39))
    d.pic('icon-air-vent-g.png', 540, 481, 26, 26, alt='icon-air-vent-g.png')
    d.pic('sig-ac.png', 576, 483.0625, 250, 21.875, alt='sig-ac.png')
    d.pic('icon-heater-g.png', 540, 517, 26, 26, alt='icon-heater-g.png')
    d.pic('sig-wh.png', 576, 519.0625, 250, 21.875, alt='sig-wh.png')
    d.pic('icon-refrigerator-g.png', 540, 553, 26, 26, alt='icon-refrigerator-g.png')
    d.pic('sig-fr.png', 576, 555.0625, 250, 21.875, alt='sig-fr.png')
    d.pic('icon-washing-machine-g.png', 540, 589, 26, 26, alt='icon-washing-machine-g.png')
    d.pic('sig-wm.png', 576, 591.0625, 250, 21.875, alt='sig-wm.png')
    d.text(110, 614, 265.2, 17.6875,
           P(R('Tín hiệu minh họa', 11.25, '526B5E'), line=13.27))
    d.shape(86, 656, 760, 146, geom='roundRect', adj=[('adj', 16438)], fill='F1F7EF', anchor='ctr', inset=False)
    d.shape(110, 670, 46, 46, geom='roundRect', adj=[('adj', 50000)], fill='DFECDD', anchor='ctr', inset=False)
    d.pic('icon-chart-column-g.png', 120.5001, 680.5001, 25, 25, alt='icon-chart-column-g.png')
    d.text(170, 672, 652.8, 28.3125,
           P(R('Dashboard và hóa đơn', 18, '16392C', font='Geist SemiBold'), line=21.24))
    d.text(170, 702, 652.8, 21.2343,
           P(R('Điện tổng, điện thiết bị và tiền điện', 13.5, '526B5E'), line=15.93))
    d.shape(112, 743, 7, 7, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(132, 736, 703.8, 23.5937,
           P(R('Xem điện theo giờ, ngày, tuần, tháng và lịch sử thiết bị', 15, '16392C'), line=17.7))
    d.shape(112, 772, 7, 7, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(132, 765, 703.8, 23.5937,
           P(R('Hóa đơn, bậc giá và dự kiến cuối kỳ tính từ điện tổng', 15, '16392C'), line=17.7))
    d.shape(86, 816, 760, 146, geom='roundRect', adj=[('adj', 16438)], fill='F1F7EF', anchor='ctr', inset=False)
    d.shape(110, 830, 46, 46, geom='roundRect', adj=[('adj', 50000)], fill='DFECDD', anchor='ctr', inset=False)
    d.pic('icon-scan-search-g.png', 120.5001, 840.5001, 25, 25, alt='icon-scan-search-g.png')
    d.text(170, 832, 652.8, 28.3125,
           P(R('Phân tích, cảnh báo và kế hoạch', 18, '16392C', font='Geist SemiBold'), line=21.24))
    d.text(170, 862, 652.8, 21.2343,
           P(R('Theo dõi thay đổi trong cách dùng điện', 13.5, '526B5E'), line=15.93))
    d.shape(112, 903, 7, 7, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(132, 896, 703.8, 23.5937,
           P(R('Cảnh báo điện nền, giờ chạy hiếm và mức dùng bất thường', 15, '16392C'), line=17.7))
    d.shape(112, 932, 7, 7, geom='roundRect', adj=[('adj', 50000)], fill='278453', anchor='ctr', inset=False)
    d.text(132, 925, 703.8, 23.5937,
           P(R('Chọn tối đa 03 việc, tính tiền dự kiến và theo dõi đến cuối kỳ', 15, '16392C'), line=17.7))
    d.shape(870, 308, 964, 650, geom='roundRect', adj=[('adj', 4308)], fill='278453', anchor='ctr', inset=False)
    d.shape(900, 336, 72, 72, geom='roundRect', adj=[('adj', 50000)], fill='DFECDD', anchor='ctr', inset=False)
    d.pic('icon-sparkles-g.png', 916.5001, 352.5001, 39, 39, alt='icon-sparkles-g.png')
    d.text(994, 340, 816, 51.9062,
           P(R('Wappi · Trợ lý năng lượng', 33, 'FFFFFF', font='Geist SemiBold'), line=38.94))
    d.text(996, 394, 816, 25.9532,
           P(R('17 công cụ · Text2SQL · RAG', 16.5, 'C9EB88', font='Geist SemiBold'), line=19.47))
    d.shape(900, 448, 904, 1, fill='4E9F78', anchor='ctr', inset=False)
    d.text(900, 462, 193.8, 24.7657,
           P(R('Vì sao cần', 15.75, 'C9EB88', font='Geist SemiBold'), line=18.59))
    d.text(1100, 460, 707.88, 56.625,
           P(R('Biểu đồ cho biết mức dùng. Wappi giải thích bằng số liệu và ngữ cảnh của chính ngôi nhà.', 18, 'FFFFFF'), line=21.24))
    d.shape(900, 540, 904, 1, fill='4E9F78', anchor='ctr', inset=False)
    d.text(900, 554, 193.8, 24.7657,
           P(R('Vai trò', 15.75, 'C9EB88', font='Geist SemiBold'), line=18.59))
    d.text(1100, 552, 707.88, 56.625,
           P(R('Hỏi đáp về điện, tiền, thời tiết và cách dùng. Nhập bằng chữ hoặc giọng nói.', 18, 'FFFFFF'), line=21.24))
    d.shape(900, 632, 904, 1, fill='4E9F78', anchor='ctr', inset=False)
    d.text(900, 646, 193.8, 24.7657,
           P(R('Hỏi đáp', 15.75, 'C9EB88', font='Geist SemiBold'), line=18.59))
    d.text(1100, 644, 707.88, 56.625,
           P(R('Text2SQL truy vấn dữ liệu theo nhà. RAG tìm văn bản, biểu giá và quy định, kèm nguồn.', 18, 'FFFFFF'), line=21.24))
    d.shape(900, 724, 904, 1, fill='4E9F78', anchor='ctr', inset=False)
    d.text(900, 738, 193.8, 24.7657,
           P(R('Chủ động gợi ý', 15.75, 'C9EB88', font='Geist SemiBold'), line=18.59))
    d.text(1100, 736, 707.88, 84.9375,
           P(R('Wappi giải thích cảnh báo, đề xuất kế hoạch và hỗ trợ đặt điều kiện theo dõi. Hệ thống tính tiền dự kiến và so kết quả với mức dùng kỳ vọng.', 18, 'FFFFFF'), line=21.24))
    d.shape(900, 845, 904, 1, fill='4E9F78', anchor='ctr', inset=False)
    d.text(900, 859, 193.8, 24.7657,
           P(R('Độ tin cậy', 15.75, 'C9EB88', font='Geist SemiBold'), line=18.59))
    d.text(1100, 857, 707.88, 56.625,
           P(R('17 công cụ tính số liệu. Truy vấn chỉ đọc, giới hạn theo nhà. Câu trả lời gắn nguồn và phân biệt số đo, ước tính, dự báo.', 18, 'FFFFFF'), line=21.24))
    d.text(86, 998, 1782.96, 20.8906,
           P(R('Nguồn: README backend và báo cáo Chặng 1. Dữ liệu demo phát lại từ bộ công khai, chưa phải thí điểm tại hộ Việt Nam.', 14.25, '526B5E'), line=15.68))


def slide04(d):
    d.slide(notes='Nhóm đã hoàn thiện chu trình đọc dữ liệu, phân rã thiết bị, tính tiền điện, dự báo, cảnh báo, lập kế hoạch và theo dõi. Hóa đơn dùng điện tổng đo được. Điện từng thiết bị là ước tính NILM và có nhãn tin cậy, phần chưa gán nằm ở Khác. Dự báo dùng lịch sử và thời tiết. Kế hoạch cho chọn 01 đến 03 việc, tính chênh lệch hóa đơn theo bậc giá và theo dõi bằng mức kỳ vọng theo thời tiết. Kết quả dự kiến trong nhà demo chưa chứng minh hộ đã làm theo hay tiết kiệm thực tế. Kiến trúc chạy là FastAPI modular monolith, TimescaleDB và 03 worker replay, NILM, insight. Có 04 nhà demo trên REFIT, Plegma, ENERTALK. Video trình bày luồng thao tác, slide chỉ giữ ảnh tổng quan.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/README.md\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/BaoCao_Chang1_WattPrint.pdf\nhttps://wattprint.ptitai.org/')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('Người dùng xem, hiểu và chọn việc tiết kiệm', 41.25, '16392C', bold=True)),
           P(R('ngay trên web app WattPrint', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('04', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: README backend và báo cáo Chặng 1. Ảnh production ngày 28/11/2026, nhà Plegma House 1.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 305, 820, 145, geom='roundRect', adj=[('adj', 16552)], fill='F1F7EF')
    d.pic('h-nh-nh-8.png', 110, 328, 42, 42)
    d.text(170, 323, 700, 46,
           P(R('Điện và tiền điện', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(170, 374, 700, 68,
           P(R('Xem điện tổng, điện từng thiết bị và lịch sử sử dụng.', 19.5, '526B5E', bold=False)),
           P(R('Hóa đơn, bậc giá và tiền cuối kỳ tính từ điện tổng.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 464, 820, 145, geom='roundRect', adj=[('adj', 16552)], fill='F1F7EF')
    d.pic('h-nh-nh-12.png', 110, 487, 42, 42)
    d.text(170, 482, 700, 46,
           P(R('Dự báo và đối chiếu', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(170, 533, 700, 68,
           P(R('Dự báo điện theo thời tiết và lịch sử của nhà.', 19.5, '526B5E', bold=False)),
           P(R('So các kỳ để tìm phần thay đổi trong cách dùng.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 623, 820, 145, geom='roundRect', adj=[('adj', 16552)], fill='F1F7EF')
    d.pic('h-nh-nh-16.png', 110, 646, 42, 42)
    d.text(170, 641, 700, 46,
           P(R('Cảnh báo bất thường', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(170, 692, 700, 68,
           P(R('Theo dõi điện nền, giờ chạy hiếm và mức dùng', 19.5, '526B5E', bold=False)),
           P(R('khác thường so với lịch sử của thiết bị.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 782, 820, 145, geom='roundRect', adj=[('adj', 16552)], fill='F1F7EF')
    d.pic('h-nh-nh-20.png', 110, 805, 42, 42)
    d.text(170, 800, 700, 46,
           P(R('Kế hoạch có theo dõi', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(170, 851, 700, 68,
           P(R('Chọn tối đa 03 việc, tính tiền dự kiến tiết kiệm.', 19.5, '526B5E', bold=False)),
           P(R('So kết quả với mức dùng kỳ vọng đến cuối kỳ.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(928, 305, 908, 685, geom='roundRect', adj=[('adj', 7007)], fill='F1F7EF')
    d.pic('t-ng-quan-webapp-l-p-d-i.png', 960, 337, 844, 474.4168, geom='roundRect', adj=[('adj', 3373)])
    d.text(960, 843, 844, 42,
           P(R('04 nhà demo trên 03 bộ dữ liệu công khai', 21.75, '278453', bold=True)),
           autofit='noAutofit')
    d.text(960, 899, 844, 64,
           P(R('REFIT, Plegma và ENERTALK. Dữ liệu được phát lại', 19.5, '526B5E', bold=False)),
           P(R('qua pipeline của sản phẩm, chưa phải hộ Việt Nam.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')


def slide05(d):
    d.slide(notes='Wappi có 17 công cụ xác định, Text2SQL lõi và RAG hybrid từ khóa cùng vector. Text2SQL dùng token phạm vi 05 phút và role chỉ đọc, các view chỉ thấy nhà đang hỏi. Số liệu do công cụ tính; mô hình ngôn ngữ chọn công cụ và diễn đạt. Câu trả lời có nhãn nguồn gốc. SSE truyền các sự kiện meta, step, token, done, error và có các luồng giọng nói. privacy.py che email, số điện thoại, CCCD, số thẻ và số tài khoản theo mẫu; không tuyên bố che được mọi tên, địa chỉ hoặc mọi dữ liệu cá nhân. guard.py có regex prompt injection và bộ guard mô hình; guard lỗi thì bỏ qua kiểm tra mô hình, còn phạm vi công cụ vẫn kiểm bằng mã. llm.py có thứ tự nhà cung cấp và chuyển sang nhà kế khi lỗi trước token đầu, không tuyên bố hội thoại không bao giờ lỗi. Giữ phần này là mô tả hoàn thiện mô-đun, không bổ sung lại các bảng cải thiện chatbot đã được yêu cầu bỏ.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/README.md\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/app/modules/copilot/services/chat.py\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/app/modules/copilot/services/privacy.py\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/app/modules/copilot/services/guard.py\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/app/modules/copilot/services/llm.py')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('Wappi kết hợp công cụ dữ liệu, Text2SQL và RAG,', 41.25, '16392C', bold=True)),
           P(R('có kiểm soát phạm vi dữ liệu và xử lý lỗi', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('05', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: README backend, copilot/services/chat.py, guard.py, privacy.py và llm.py. Ảnh production Plegma House 1.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.text(142.3005, 329, 743.3994, 52,
           P(R('"Thiết bị nào tốn điện nhất?"', 25.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.shape(968, 305, 868, 127, geom='roundRect', adj=[('adj', 18898)], fill='F1F7EF')
    d.pic('h-nh-nh-11.png', 994, 325, 38, 38)
    d.text(1048, 318, 760, 43,
           P(R('17 công cụ xác định', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1048, 365, 760, 64,
           P(R('Công cụ tính số, mô hình chọn công cụ và diễn đạt.', 18.75, '526B5E', bold=False)),
           P(R('Câu trả lời AI có nhãn nguồn và cảnh báo trên giao diện.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(968, 442, 868, 127, geom='roundRect', adj=[('adj', 18898)], fill='F1F7EF')
    d.pic('h-nh-nh-12.png', 994, 462, 38, 38)
    d.text(1048, 455, 760, 43,
           P(R('Text2SQL theo phạm vi nhà', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1048, 502, 760, 64,
           P(R('Câu hỏi dữ liệu tự do dùng token phạm vi và role', 18.75, '526B5E', bold=False)),
           P(R('SQL chỉ đọc, không truy vấn dữ liệu của nhà khác.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(968, 579, 868, 127, geom='roundRect', adj=[('adj', 18898)], fill='F1F7EF')
    d.pic('h-nh-nh-19.png', 994, 599, 38, 38)
    d.text(1048, 592, 760, 43,
           P(R('RAG có nguồn văn bản', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1048, 639, 760, 64,
           P(R('Tìm kết hợp từ khóa và vector, ưu tiên biểu giá mới.', 18.75, '526B5E', bold=False)),
           P(R('Câu trả lời dẫn văn bản được truy xuất.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(968, 716, 868, 127, geom='roundRect', adj=[('adj', 18898)], fill='F1F7EF')
    d.pic('h-nh-nh-23.png', 994, 736, 38, 38)
    d.text(1048, 729, 760, 43,
           P(R('Hội thoại chữ và giọng nói', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1048, 776, 760, 64,
           P(R('SSE hiển thị câu trả lời theo luồng. Hỗ trợ nhập', 18.75, '526B5E', bold=False)),
           P(R('giọng nói, đọc to và hội thoại bằng giọng nói.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(968, 853, 868, 127, geom='roundRect', adj=[('adj', 18898)], fill='F1F7EF')
    d.pic('h-nh-nh-27.png', 994, 873, 38, 38)
    d.text(1048, 866, 760, 43,
           P(R('Guardrail và xử lý lỗi', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1048, 913, 760, 64,
           P(R('Che các mẫu dữ liệu cá nhân, lọc prompt injection.', 18.75, '526B5E', bold=False)),
           P(R('Đổi nhà cung cấp khi lỗi trước chữ đầu tiên.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.pic('wappi-curious-t-avatar-g-c-c-a.png', 824, 315, 76, 80.562, alt='Wappi, curious, từ avatar gốc của dự án')
    d.shape(142.3004, 401, 743.3994, 572, geom='roundRect', adj=[('adj', 5594)], fill='F1F7EF', style=True, anchor='ctr', inset=False)
    d.pic('c-u-tr-l-i-wappi-c-ngu-n-bi-u-.png', 158.3005, 417, 711.3994, 540, geom='roundRect', adj=[('adj', 2963)], alt='Câu trả lời Wappi có nguồn, biểu đồ, các nút thao tác và cảnh báo nội dung AI')


def slide06(d):
    d.slide(notes='Baseline nghiên cứu là NILMFormer có 04 đầu ra thiết bị. 2Stage thêm nhánh GRU detector dự đoán trạng thái và mask bật tắt. Hai nhánh đọc cùng cửa sổ điện tổng. Công suất cuối bằng đầu ra regressor nhân mask cứng, nên khi dự đoán tắt thì công suất bằng 0. Nhánh hồi quy vẫn được tính, không có bỏ qua tính toán khi detector dự đoán tắt. Khi học dùng BCE cho trạng thái, loss hồi quy và straight-through estimator cho mask cứng. Slide mô tả khác biệt kiến trúc, không trình bày quy trình train. Nghiên cứu chưa có ablation tách riêng detector và mask. Worker sản phẩm đã tích hợp mô hình chung 2Stage.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/tex/nilm.tex\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/nilm-eval/training/model/TwoStageNILMFormer/TwoStageNILMFormer.py')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('2Stage bổ sung nhánh phát hiện bật và tắt', 41.25, '16392C', bold=True)),
           P(R('để kiểm soát đầu ra công suất của NILMFormer', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('06', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: Báo cáo Chặng 1 và TwoStageNILMFormer.py. Đây là mô hình cải tiến nghiên cứu.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 305, 548, 616, geom='roundRect', adj=[('adj', 5839)], fill='F1F7EF')
    d.shape(656, 305, 1180, 616, geom='roundRect', adj=[('adj', 5195)], fill='F1F7EF')
    d.text(116, 337, 484, 52,
           P(R('Baseline', 29.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(116, 397, 484, 45,
           P(R('NILMFormer 04 đầu ra', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(164, 494, 380, 142, geom='roundRect', adj=[('adj', 11268)], fill='DFECDD')
    d.text(190, 519, 328, 54,
           P(R('Điện tổng', 26.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(190, 582, 328, 46,
           P(R('Công suất của nhà', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(164, 716, 380, 142, geom='roundRect', adj=[('adj', 11268)], fill='FFFFFF')
    d.text(190, 741, 328, 54,
           P(R('NILMFormer', 26.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(190, 804, 328, 46,
           P(R('Công suất thiết bị', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.connector(354, 636, 0, 80, '278453', 3, geom='straightConnector1', tail='triangle')
    d.text(688, 337, 1070, 52,
           P(R('2Stage', 29.25, '278453', bold=True)),
           autofit='noAutofit')
    d.text(688, 397, 1070, 46,
           P(R('Cùng đầu vào, thêm detector GRU và mask bật hoặc tắt', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(688, 616, 246, 152, geom='roundRect', adj=[('adj', 10526)], fill='DFECDD')
    d.text(714, 641, 194, 54,
           P(R('Điện tổng', 26.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(714, 704, 194, 56,
           P(R('Cùng cửa sổ', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(1012, 478, 410, 145, geom='roundRect', adj=[('adj', 11034)], fill='FFFFFF')
    d.text(1038, 503, 358, 54,
           P(R('GRU detector', 26.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1038, 566, 358, 49,
           P(R('Dự đoán trạng thái', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(1012, 730, 410, 145, geom='roundRect', adj=[('adj', 11034)], fill='FFFFFF')
    d.text(1038, 755, 358, 54,
           P(R('NILMFormer', 26.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1038, 818, 358, 49,
           P(R('Dự đoán công suất', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(1510, 647, 95, 95, geom='roundRect', adj=[('adj', 16842)], fill='278453')
    d.text(1510, 637, 95, 105,
           P(R('×', 54.75, 'FFFFFF', bold=True), align='ctr'),
           autofit='noAutofit')
    d.shape(1628, 615.5001, 184, 158, geom='roundRect', adj=[('adj', 10127)], fill='DFECDD', style=True, anchor='ctr', inset=False)
    d.text(1644, 631.5001, 152, 44,
           P(R('Đầu ra', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1644, 690.5001, 152, 72,
           P(R('Tắt thì', 21, '526B5E', bold=False)),
           P(R('bằng 0', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(1628, 624.5001, 2, 140)
    d.connector(934, 550.5001, 78, 141.5001, '278453', 3, geom='bentConnector3', adj=[('adj1', 50000)], flip='v', tail='triangle')
    d.connector(934, 692, 78, 110.5001, '278453', 3, geom='bentConnector3', adj=[('adj1', 50000)], tail='triangle')
    d.connector(1422, 550.5001, 88, 144, '278453', 3, geom='bentConnector3', adj=[('adj1', 50000)], tail='triangle')
    d.connector(1422, 694.5001, 88, 108, '278453', 3, geom='bentConnector3', adj=[('adj1', 50000)], flip='v', tail='triangle')
    d.connector(1605, 694.5001, 23, 0, '278453', 3, geom='straightConnector1', tail='triangle')
    d.shape(84, 944, 1752, 57, geom='roundRect', adj=[('adj', 28070)], fill='278453')
    d.text(112, 955, 1696, 38,
           P(R('Công suất đầu ra bằng công suất dự đoán nhân mask. Nhánh hồi quy vẫn chạy ở cả 02 mô hình.', 20.25, 'FFFFFF', bold=True)),
           autofit='noAutofit')


def slide07(d):
    d.slide(notes='Bảng giữ đủ 11 chỉ số của báo cáo trên toàn bộ 07 hộ test. Precision 0,553 thành 0,555, Recall 0,553 thành 0,699, F1 0,535 thành 0,605. MAE 13,6 thành 11,0 W, RMSE 96,5 thành 94,9 W. NDE 0,497 thành 0,555, SAE 0,273 thành 0,297 và sai số năng lượng 4,68 thành 4,77 kWh đều kém hơn. NEP 1,109 thành 0,932, TECA 0,445 thành 0,534, MR 0,367 thành 0,468 tốt hơn. Precision, Recall, F1, TECA và MR cao hơn là tốt hơn; các chỉ số còn lại thấp hơn là tốt hơn. 2Stage bắt được nhiều lần bật hơn, đổi lại có báo bật nhầm. Sai số bình phương tăng khi nhầm cả chu trình tải lớn. SAE và tổng kWh cho phép sai thừa và sai thiếu bù trừ, trong khi NEP không cho bù trừ. Không gọi F1 là phần trăm chính xác. Đây là cải tiến mô hình, không phải số đo tiết kiệm điện của hộ.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/tex/nilm.tex')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('2Stage chung cải thiện 08/11 chỉ số,', 41.25, '16392C', bold=True)),
           P(R('đặc biệt ở khả năng phát hiện bật và tắt', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('07', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: Báo cáo Chặng 1, bảng 3. Mô hình chung trên toàn bộ tập test của 07 hộ REFIT, 04 thiết bị.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.text(84, 290, 1752, 42,
           P(R('Đánh giá trên cùng dữ liệu và cùng cách tính chỉ số.', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.table(84, 351, [613.76, 241.12, 241.12], height=600, rows=[
        (50, [
            cell(P(R('Chỉ số', 19.5, 'FFFFFF', bold=True)), '16392C'),
            cell(P(R('Baseline', 19.5, 'FFFFFF', bold=True), align='ctr'), '16392C'),
            cell(P(R('2Stage', 19.5, 'FFFFFF', bold=True), align='ctr'), '16392C')]),
        (50, [
            cell(P(R('Precision', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,553', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,555', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('Recall', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,553', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,699', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('F1', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,535', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,605', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('MAE, W', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('13,6', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('11,0', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('RMSE, W', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('96,5', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('94,9', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('NDE', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,497', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,555', 19.5, '99552C', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('SAE', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,273', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,297', 19.5, '99552C', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('Sai số điện năng, kWh', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('4,68', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('4,77', 19.5, '99552C', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('NEP', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('1,109', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,932', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('TECA', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,445', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,534', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('MR', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,367', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,468', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
    ])
    d.shape(1204, 351, 632, 600, geom='roundRect', adj=[('adj', 5333)], fill='F1F7EF')
    d.text(1236, 379, 568, 104,
           P(R('0,605', 61.5, '278453', bold=True)),
           autofit='noAutofit')
    d.text(1236, 492, 568, 49,
           P(R('F1 mô hình chung', 24.75, '16392C', bold=True)),
           autofit='noAutofit')
    d.chart(1236, 571, 568, 321, 'chart1.xml',
            ['F1'], {'Baseline': [0.535], '2Stage': [0.605]},
            number_format='0.000')
    d.text(1236, 906, 568, 42,
           P(R('Recall tăng, Precision gần giữ nguyên.', 18.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.text(84, 969, 1752, 42,
           P(R('2Stage giảm bỏ sót, nhưng NDE, SAE và sai số tổng điện năng vẫn kém baseline.', 21, '16392C', bold=True)),
           autofit='noAutofit')
    d.pic('wappi-celebrate-t-avatar-g-c-c.png', 1700, 382.1287, 92, 97.7427, alt='Wappi, celebrate, từ avatar gốc của dự án')


def slide08(d):
    d.slide(notes='Bảng giữ đủ 11 chỉ số của mô hình riêng khi dùng trên hộ khác. Tất cả 11 chỉ số đều tốt hơn baseline. MAE giảm từ 23,7 xuống 17,4 W, khoảng 26,6%, làm tròn 27%. F1 tăng từ 0,374 lên 0,415. Tuy vậy mô hình 2Stage giảm F1 từ 0,557 tại hộ đã học xuống 0,415 tại hộ chưa thấy, MAE tăng 11,5 lên 17,4 W. Không gộp kết quả này với F1 0,605 ở mô hình chung. Thiết bị và mức tải khác nhau gây độ suy giảm khác nhau; Microwave trên hộ mới chỉ có F1 0,079. Đây không phải kết quả thử nghiệm tại Việt Nam.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/tex/nilm.tex')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('Khi mô hình riêng chuyển sang hộ chưa thấy,', 41.25, '16392C', bold=True)),
           P(R('2Stage tốt hơn baseline ở cả 11 chỉ số', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('08', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: Báo cáo Chặng 1, bảng 4. Mô hình riêng được đánh giá trên các hộ REFIT khác với hộ đã học.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.text(84, 290, 1752, 42,
           P(R('Kết quả chuyển hộ, tách khỏi thiết lập mô hình chung ở slide trước.', 20.25, '526B5E', bold=False)),
           autofit='noAutofit')
    d.table(84, 351, [613.76, 241.12, 241.12], height=600, rows=[
        (50, [
            cell(P(R('Chỉ số', 19.5, 'FFFFFF', bold=True)), '16392C'),
            cell(P(R('Baseline', 19.5, 'FFFFFF', bold=True), align='ctr'), '16392C'),
            cell(P(R('2Stage', 19.5, 'FFFFFF', bold=True), align='ctr'), '16392C')]),
        (50, [
            cell(P(R('Precision', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,396', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,406', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('Recall', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,409', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,506', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('F1', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,374', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,415', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('MAE, W', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('23,7', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('17,4', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('RMSE, W', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('141,6', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('127,7', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('NDE', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,912', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,875', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('SAE', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,821', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,618', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('Sai số điện năng, kWh', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('16,08', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('11,37', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('NEP', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('1,939', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('1,281', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
        (50, [
            cell(P(R('TECA', 19.5, '16392C', bold=False)), 'F1F7EF'),
            cell(P(R('0,030', 19.5, '16392C', bold=False), align='ctr'), 'F1F7EF'),
            cell(P(R('0,360', 19.5, '278453', bold=True), align='ctr'), 'F1F7EF')]),
        (50, [
            cell(P(R('MR', 19.5, '16392C', bold=False)), 'FFFFFF'),
            cell(P(R('0,180', 19.5, '16392C', bold=False), align='ctr'), 'FFFFFF'),
            cell(P(R('0,274', 19.5, '278453', bold=True), align='ctr'), 'FFFFFF')]),
    ])
    d.shape(1204, 351, 632, 600, geom='roundRect', adj=[('adj', 5333)], fill='F1F7EF')
    d.text(1236, 393, 568, 64,
           P(R('Giảm khoảng 27%', 32.25, '278453', bold=True)),
           autofit='noAutofit')
    d.text(1236, 470, 568, 48,
           P(R('MAE công suất khi chuyển hộ', 22.5, '16392C', bold=True)),
           autofit='noAutofit')
    d.chart(1236, 571, 568, 321, 'chart2.xml',
            ['MAE, W'], {'Baseline': [23.7], '2Stage': [17.4]},
            number_format='0.0')
    d.text(1236, 906, 568, 42,
           P(R('F1 tăng từ 0,374 lên 0,415.', 19.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.text(84, 969, 1752, 42,
           P(R('Chuyển hộ vẫn khó. F1 của 2Stage giảm từ 0,557 ở hộ đã học xuống 0,415 ở hộ mới.', 21, '16392C', bold=True)),
           autofit='noAutofit')


def slide09(d):
    d.slide(notes='Kết quả cho thấy detector và mask giúp 2Stage phát hiện thêm sự kiện bật, song còn báo bật nhầm, nhất là máy giặt và máy rửa bát. NDE, SAE và tổng năng lượng của mô hình chung còn kém baseline. Mô hình chung có F1 cao hơn mô hình riêng ở 6/7 hộ, kể cả 03 hộ nó chưa thấy: 0,535 so với 0,479 của mô hình riêng được học tại chính hộ đó. Mô hình riêng có NDE tốt hơn ở 6/7 hộ, NEP và TECA tốt hơn ở cả nhóm hộ đã thấy và chưa thấy, nên dữ liệu đa hộ hỗ trợ nhận ra lần bật, còn dữ liệu riêng hỗ trợ khớp biên độ và năng lượng. Demo Docker của khối NILM chạy 01 lõi CPU, 512 MB RAM, dùng đỉnh 354 MB và phân rã 1.536 phút trong 0,33 đến 0,36 giây, không cần GPU. Đây không phải tài nguyên của toàn bộ API, DB hay Wappi. Mô hình chung 2Stage đã tích hợp vào worker sản phẩm. Bước tiếp theo là so với bundle trước đó, xử lý lỗi detector và thu tham chiếu tại Việt Nam. Nhóm tiếp tục hoàn thiện phiên bản mobile. Chưa có thí điểm hộ Việt Nam hoặc số đo tiết kiệm sau can thiệp.\n\nNguồn:\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/tex/nilm.tex\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/docs/baocao-chang1/BaoCao_Chang1_WattPrint.pdf\nD:/Dev_Projects/project-wattprint/wattprint-fastapi/README.md')
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(84, 132, 1752, 140,
           P(R('2Stage cải thiện phát hiện bật/tắt,', 41.25, '16392C', bold=True)),
           P(R('nhóm tiếp tục kiểm chứng năng lượng và khả năng chuyển hộ', 41.25, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('09', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.text(92, 1013, 1600, 28,
           P(R('Nguồn: Báo cáo Chặng 1, kết luận NILM và cấu hình demo Docker. Tài nguyên dưới đây chỉ cho khối NILM.', 13.5, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 307, 1752, 151, geom='roundRect', adj=[('adj', 15894)], fill='F1F7EF')
    d.pic('h-nh-nh-8-2.png', 116, 339, 46, 46)
    d.text(190, 333, 525, 95,
           P(R('Kết quả và đánh đổi', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(755, 336, 1040, 100,
           P(R('2Stage giảm bỏ sót và tốt hơn ở phần lớn chỉ số. Mô hình chung vẫn', 21, '526B5E', bold=False)),
           P(R('kém baseline về NDE, SAE và sai số tổng điện năng.', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 473, 1752, 151, geom='roundRect', adj=[('adj', 15894)], fill='F1F7EF')
    d.pic('h-nh-nh-12-2.png', 116, 505, 46, 46)
    d.text(190, 499, 525, 95,
           P(R('Mô hình chung và mô hình riêng', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(755, 502, 1040, 100,
           P(R('Mô hình chung có F1 tốt hơn ở 6/7 hộ, kể cả hộ chưa thấy. Mô hình riêng', 21, '526B5E', bold=False)),
           P(R('khớp năng lượng tốt hơn ở một số chỉ số, nên cần chọn theo mục tiêu.', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 639, 1752, 151, geom='roundRect', adj=[('adj', 15894)], fill='F1F7EF')
    d.pic('h-nh-nh-11.png', 116, 671, 46, 46)
    d.text(190, 665, 525, 95,
           P(R('Khả năng chạy trên CPU', 24, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(755, 668, 1040, 100,
           P(R('Demo Docker dùng 01 lõi CPU, 512 MB RAM, đỉnh 354 MB.', 21, '526B5E', bold=False)),
           P(R('Phân rã 1.536 phút dữ liệu trong 0,33 đến 0,36 giây, không cần GPU.', 21, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(84, 805, 1752, 151, geom='roundRect', adj=[('adj', 15894)], fill='278453')
    d.pic('h-nh-nh-20-2.png', 116, 837, 46, 46)
    d.text(190, 831, 525, 95,
           P(R('Việc nhóm cần hoàn thiện tiếp', 24, 'FFFFFF', bold=True)),
           autofit='noAutofit')
    d.text(755, 834, 1040, 100,
           P(R('Đánh giá 2Stage trong worker, thu tham chiếu tại hộ Việt Nam.', 21, 'DFECDD', bold=False)),
           P(R('Hoàn thiện phiên bản mobile và kiểm chứng hiệu quả sử dụng.', 21, 'DFECDD', bold=False)),
           autofit='noAutofit')


def slide10(d):
    d.slide(notes='Slide chuyển sang phần video demo sản phẩm trước khi cảm ơn. Trình bày tổng quan và hóa đơn, cảnh báo và kế hoạch, rồi Wappi chữ hoặc giọng nói. Slide không nhúng file draft-v3.mp4 vì đó là video nháp trong thư mục video và chưa được chỉ định làm bản phát chính thức. URL mở production, chọn Xem nhà demo. Dữ liệu nhà demo là bộ công khai được phát lại, các số từng thiết bị là ước tính.\n\nNguồn:\nhttps://wattprint.ptitai.org/\nD:/Dev_Projects/project-wattprint/wattprint-nextjs/docs/demo-video.md\nQR dùng file qr-wattprint.png do người dùng cung cấp, đã giải mã kiểm tra đúng https://wattprint.ptitai.org/.')
    d.shape(68, 734, 264, 264, geom='roundRect', adj=[('adj', 7576)], fill='FFFFFF', line=('CBDACE', 0.8), style=True, anchor='ctr', inset=False)
    d.pic('logo-ai26.png', 1571.5756, 27, 150.9711, 46)
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812)
    d.pic('logo-ript.png', 1810, 27, 46, 46)
    d.text(86, 38.0001, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', bold=True, font='Geist SemiBold')),
           autofit='noAutofit')
    d.text(84, 267, 930, 249,
           P(R('Demo', 78.75, '16392C', bold=True)),
           P(R('sản phẩm', 78.75, '16392C', bold=True)),
           autofit='noAutofit')
    d.text(90, 595, 850, 130,
           P(R('Theo dõi điện và tiền điện.', 29.25, '278453', bold=False)),
           P(R('Hỏi Wappi bằng dữ liệu của nhà.', 29.25, '278453', bold=False)),
           autofit='noAutofit')
    d.text(355, 791, 650, 61,
           P(R('wattprint.ptitai.org', 33, '278453', bold=True)),
           link='https://wattprint.ptitai.org/',
           autofit='noAutofit')
    d.text(355, 869, 650, 80,
           P(R('Chọn "Xem nhà demo" để trải nghiệm.', 21.75, '526B5E', bold=False)),
           autofit='noAutofit')
    d.shape(1058, 226, 778, 679, geom='roundRect', adj=[('adj', 4713)], fill='278453')
    d.pic('h-nh-nh-9.png', 1094, 290, 51, 51)
    d.text(1172, 287, 620, 63,
           P(R('Tổng quan và hóa đơn', 27, 'FFFFFF', bold=True)),
           autofit='noAutofit')
    d.text(1172, 367, 620, 82,
           P(R('Điện từng thiết bị, bậc giá và dự báo.', 21, 'DFECDD', bold=False)),
           autofit='noAutofit')
    d.pic('h-nh-nh-20-2.png', 1094, 494, 51, 51)
    d.text(1172, 491, 620, 63,
           P(R('Cảnh báo và kế hoạch', 27, 'FFFFFF', bold=True)),
           autofit='noAutofit')
    d.text(1172, 571, 620, 82,
           P(R('Nhận ra biến động, chọn việc và đo lại.', 21, 'DFECDD', bold=False)),
           autofit='noAutofit')
    d.pic('h-nh-nh-15.png', 1094, 698, 51, 51)
    d.text(1172, 695, 620, 63,
           P(R('Trò chuyện với Wappi', 27, 'FFFFFF', bold=True)),
           autofit='noAutofit')
    d.text(1172, 775, 620, 82,
           P(R('Hỏi bằng chữ hoặc giọng nói.', 21, 'DFECDD', bold=False)),
           autofit='noAutofit')
    d.text(1776, 1013, 55, 27,
           P(R('10', 16.5, '526B5E', bold=False), align='r'),
           autofit='noAutofit')
    d.pic('wattprint-ptitai.png', 88, 754, 224, 224, alt='QR mở https://wattprint.ptitai.org/', link='https://wattprint.ptitai.org/')
    d.pic('wappi-greeting-t-avatar-g-c-c-.png', 760, 291.1647, 145, 153.6706, alt='Wappi, greeting, từ avatar gốc của dự án')


def slide11(d):
    d.slide(notes='Thông điệp kết dùng nguyên văn từ deck ESIC. Giữ mã AI26C0062 và thông tin liên hệ hiện tại. Không dùng ảnh sản phẩm ở slide cảm ơn. QR do người dùng cung cấp mở https://wattprint.ptitai.org/.')
    d.text(86, 38, 306, 33.0313,
           P(R('WattPrint', 21, '16392C', font='Geist SemiBold'), line=24.78))
    d.pic('logo-ai26.png', 1571.5757, 27, 150.9711, 46, alt='logo-ai26.png')
    d.pic('logo-ptit.png', 1752, 27.0938, 35, 45.7812, alt='logo-ptit.png')
    d.pic('logo-ript.png', 1810, 27, 46, 46, alt='logo-ript.png')
    d.text(86, 150, 1071, 169.9062,
           P(R('Cảm ơn vì đã', 54, '16392C', font='Geist SemiBold', spacing=-1.5, kern=0), line=63.72),
           P(R('lắng nghe', 54, '16392C', font='Geist SemiBold', spacing=-1.5, kern=0), line=63.72))
    d.text(86, 380, 1080, 220,
           P(R('“Trợ lý năng lượng AI đồng hành cùng mọi gia đình:', 30, '278453', font='Geist SemiBold', spacing=-0.6, kern=0), line=39),
           P(R('Thấu hiểu năng lượng, tiết kiệm hợp lý,', 30, '278453', font='Geist SemiBold', spacing=-0.6, kern=0), line=39),
           P(R('bảo vệ tài nguyên cho tương lai.”', 30, '278453', font='Geist SemiBold', spacing=-0.6, kern=0), line=39))
    d.shape(86, 760, 1000, 1, fill='CBDACE', anchor='ctr', inset=False)
    d.text(86, 790, 408, 27.125,
           P(R('Liên hệ và trải nghiệm', 17.25, '526B5E', font='Geist SemiBold'), line=20.36))
    d.text(86, 830, 1020, 35.3907,
           P(R('Nguyễn Trường Giang · PTIT.UDU.S4U · AI26C0062', 22.5, '16392C', font='Geist SemiBold'), line=26.55))
    d.pic('icon-mail-g.png', 86, 884, 30, 30, alt='icon-mail-g.png')
    d.text(128, 882, 918, 33.0313,
           P(R('giangnt.b23cc055@stu.ptit.edu.vn', 21, '16392C'), line=24.78))
    d.text(86, 938, 918, 33.0313,
           P(R('wattprint.ptitai.org', 21, '16392C'), line=24.78))
    d.shape(1240, 230, 600, 680, geom='roundRect', adj=[('adj', 13333)], fill='F1F7EF', style=True, anchor='ctr', inset=False)
    d.shape(1300, 290, 480, 480, geom='roundRect', adj=[('adj', 4167)], fill='FFFFFF', style=True, anchor='ctr', inset=False)
    d.pic('wattprint-ptitai.png', 1340, 330, 400, 400, alt='QR mở https://wattprint.ptitai.org/', link='https://wattprint.ptitai.org/')
    d.text(1270, 804.9999, 540, 40,
           P(R('Quét để trải nghiệm web app', 21.75, '278453'), align='ctr'),
           textbox=True,
           autofit='spAutoFit')
    d.text(1270, 855, 540, 35,
           P(R('Chọn "Xem nhà demo"', 19.5, '278453'), align='ctr'),
           textbox=True,
           autofit='spAutoFit')
    d.pic('wappi-greeting-t-avatar-g-c-c-.png', 780, 162.4123, 120, 127.1755, alt='Wappi vui vẻ chào ở slide cảm ơn')


def build(out=HERE / "final.pptx"):
    d = Deck()
    for f in (slide01, slide02, slide03, slide04, slide05, slide06, slide07, slide08, slide09, slide10, slide11):
        f(d)
    d.save(out)
    return out


if __name__ == "__main__":
    print(build())
