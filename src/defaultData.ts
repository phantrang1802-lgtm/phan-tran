import { ProjectData } from "./types";
import walleAssembly from "./assets/images/walle_assembly_1782292601274.jpg";
import walleFinished from "./assets/images/walle_finished_1782292637725.jpg";

export const defaultProjectData: ProjectData = {
  className: "Lớp 12A1",
  introTitle: "Dự án chế tạo Robot Wall-E",
  introDesc: "Nhóm học sinh chúng mình đã cùng nhau lên ý tưởng, thiết kế 3D và tự tay lắp ráp một chú robot Wall-E siêu dễ thương từ các linh kiện in 3D và mạch điều khiển thông minh. Chú robot có khả năng tự động di chuyển bánh xích tránh chướng ngại vật, xoay đầu nhìn ngắm xung quanh tò mò nhờ động cơ servo, và phát ra những tiếng kêu bíp-bốp vui tai đầy biểu cảm. Dự án không chỉ là một bài tập kỹ thuật mà còn truyền tải thông điệp xanh về việc tái chế rác thải công nghệ và bảo vệ hành tinh xanh của chúng ta!",
  resultText: "Hành trình chế tạo chú robot Wall-E này không chỉ là những buổi chiều hàn mạch đầy khói thiếc và mồ hôi, mà còn là niềm vui vỡ òa khi thấy chú robot lần đầu tiên di chuyển được trên sàn nhà và tự động lách qua chân bàn! Cả nhóm đã học hỏi được rất nhiều về lập trình Arduino, cách lắp ráp cơ khí bánh xích, xử lý lỗi kẹt động cơ servo, và trên hết là tinh thần đồng đội gắn kết vượt qua mọi khó khăn thử thách.",
  imageUrlFinished: walleFinished,
  imageUrlAssembly: walleAssembly,
  members: [
    {
      id: 1,
      name: "Nguyễn Hoàng Nam",
      role: "Trưởng nhóm - Thiết kế 3D",
      avatar: "🤖",
      desc: "Chuyên vẽ mô hình 3D trên Fusion 360, Tinkercad và chịu trách nhiệm in 3D các bộ phận mắt kính, khớp cổ xoay, nắp hộp rác của Wall-E."
    },
    {
      id: 2,
      name: "Trần Minh Đức",
      role: "Kỹ sư Cơ khí & Lắp ráp",
      avatar: "🔧",
      desc: "Gia công phần cứng bánh xích, lắp ráp các cánh tay gạt rác bằng kim loại tái chế, cân chỉnh trọng tâm giúp robot di chuyển mượt mà."
    },
    {
      id: 3,
      name: "Lê Quốc Anh",
      role: "Lập trình viên Arduino",
      avatar: "💻",
      desc: "Viết mã nguồn C++ điều khiển chip ATmega328, lập trình giải thuật tránh vật cản bằng cảm biến siêu âm và phối hợp các chuyển động biểu cảm."
    },
    {
      id: 4,
      name: "Phạm Khánh Huyền",
      role: "Thiết kế Mạch & Đấu nối",
      avatar: "⚡",
      desc: "Đấu nối dây mạch điện từ Arduino Uno R3 sang module cầu H L298N, hàn dây động cơ, thiết lập còi buzzer và bố trí pin sạc 18650 an toàn."
    },
    {
      id: 5,
      name: "Đỗ Mai Chi",
      role: "Biên tập & Thuyết trình",
      avatar: "📸",
      desc: "Chụp ảnh ghi lại tiến độ dự án, viết bài nhật ký chế tạo, chuẩn bị slide báo cáo và đại diện nhóm thuyết trình sản phẩm trước thầy cô."
    }
  ],
  steps: [
    {
      id: 1,
      title: "Thiết kế 3D & Ý tưởng",
      desc: "Nhóm cùng phác thảo hình dáng Wall-E ra giấy, tính toán tỷ lệ cơ thể và vẽ các bộ phận đầu, cổ, hộp xích truyền động trên Tinkercad/Fusion 360 để đảm bảo lắp ghép ăn khớp 100%.",
      duration: "Tuần 1",
      status: "Hoàn thành",
      challenge: "Tính toán tỉ lệ mắt của Wall-E sao cho biểu cảm nhất mà không bị quá nặng khiến servo bị quá tải khi ngửa đầu.",
      materials: ["Giấy phác thảo", "Phần mềm Tinkercad", "Laptop thiết kế"]
    },
    {
      id: 2,
      title: "Gia công khung sườn",
      desc: "Sử dụng máy in 3D in liên tục trong 48 giờ để tạo ra đầu, mắt và các bánh răng dẫn động xích. Đồng thời cắt nhựa mica đen mờ làm nắp sườn và trang trí vỏ ngoài màu cam đặc trưng.",
      duration: "Tuần 2",
      status: "Hoàn thành",
      challenge: "Nhựa in bị cong vênh ở các góc của hộp chứa rác lớn. Nhóm phải chỉnh lại nhiệt độ bàn in lên 65 độ C để khắc phục.",
      materials: ["Nhựa in 3D PLA cam/đen", "Tấm nhựa mica dày 2mm", "Dao cắt mica chuyên dụng"]
    },
    {
      id: 3,
      title: "Lắp ráp cơ khí",
      desc: "Lắp đặt trục xích truyền động bằng đai cao su kéo dãn, kết nối 2 động cơ giảm tốc DC 5V và bắt vít 2 servo SG90 giúp đầu gập và xoay linh hoạt.",
      duration: "Tuần 3",
      status: "Hoàn thành",
      challenge: "Xích truyền động bị tuột khi robot cua gấp. Cần thiết kế thêm bánh tì tăng xích tự chế bằng vòng bi cũ.",
      materials: ["Động cơ giảm tốc DC bánh vàng", "Servo SG90 9g", "Trục sắt 3mm", "Ốc vít M3"]
    },
    {
      id: 4,
      title: "Đấu nối mạch điện",
      desc: "Lắp đặt board Arduino Uno R3 vào khoang bụng, đi dây cấp nguồn từ 2 viên pin sạc 18650 qua module cầu H L298N, tích hợp cảm biến siêu âm HC-SR04 ở ngực làm mắt quét khoảng cách.",
      duration: "Tuần 4",
      status: "Hoàn thành",
      challenge: "Module L298N bị sụt áp làm Arduino bị reset liên tục khi cả hai động cơ DC cùng khởi động. Khắc phục bằng cách lắp tụ lọc nguồn 470uF song song.",
      materials: ["Arduino Uno R3", "Cầu H L298N", "Cảm biến HC-SR04", "Pin sạc 18650 3.7V", "Dây cắm breadboard"]
    },
    {
      id: 5,
      title: "Lập trình & Kiểm thử",
      desc: "Nạp code C++ vào Arduino IDE. Thiết lập khoảng cách an toàn 20cm để robot dừng lại, quay servo quét trái/phải để tìm hướng trống và rẽ hướng di chuyển tiếp, kết hợp nhạc còi buzzer.",
      duration: "Tuần 5",
      status: "Hoàn thành",
      challenge: "Cảm biến siêu âm bị nhiễu khi đo vào bề mặt xốp hoặc rèm vải. Nhóm đã viết thêm bộ lọc trung bình động trong code để triệt tiêu nhiễu.",
      materials: ["Phần mềm Arduino IDE", "Dây cáp USB nạp chương trình", "Còi Buzzer"]
    }
  ],
  rolesAssignment: [
    { id: 1, roleName: "Người chụp ảnh / Quay phim", memberName: "Đỗ Mai Chi" },
    { id: 2, roleName: "Người viết bài / Biên tập quy trình", memberName: "Đỗ Mai Chi & Nguyễn Hoàng Nam" },
    { id: 3, roleName: "Người in 3D", memberName: "Nguyễn Hoàng Nam" },
    { id: 4, roleName: "Người lắp ráp cơ khí", memberName: "Trần Minh Đức & Nguyễn Hoàng Nam" },
    { id: 5, roleName: "Người thuyết trình & Báo cáo", memberName: "Phạm Khánh Huyền" },
    { id: 6, roleName: "Người lập trình & Code Arduino", memberName: "Lê Quốc Anh" },
    { id: 7, roleName: "Người thiết kế mạch điện", memberName: "Phạm Khánh Huyền & Trần Minh Đức" }
  ]
};
