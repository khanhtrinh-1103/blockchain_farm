export const cropData = {
  'Lúa': [
    {
      id: 'lua_xuan',
      season: 'Xuân',
      months: 'Tháng 2 - Tháng 5',
      duration: 90, // Tổng thời gian (ngày)
      weather: 'Nhiệt độ 18-25°C, mưa xuân nhẹ, độ ẩm cao',
      summary: [
        'Chuẩn bị đất: Cày bừa kỹ, làm đất tơi xốp, phẳng để cấy lúa.',
        'Bón lót: 2-3 tấn phân chuồng hoai mục/ha, 90-100 kg N, 40-60 kg P₂O₅/ha.',
        'Gieo hạt: Ngâm hạt 24h, ủ 48h, gieo mạ trên đất ướt.',
        'Cấy lúa: Khi mạ cao 20-25cm, cấy với mật độ 25-30 cây/m².',
        'Chăm sóc: Tưới nước đều, bón thúc sau 20 ngày, phòng trừ sâu bệnh.',
        'Thu hoạch: Sau 90 ngày, khi lúa chín đều.'
      ],
      dailyTasks: [
        { day: 1, task: 'Cày bừa đất, làm tơi xốp.' },
        { day: 2, task: 'Bón lót phân chuồng 2-3 tấn/ha, 90-100 kg N, 40-60 kg P₂O₅/ha.' },
        { day: 3, task: 'Ngâm hạt giống trong nước sạch 24h.' },
        { day: 4, task: 'Ủ hạt giống 48h để nảy mầm.' },
        { day: 5, task: 'Gieo mạ trên đất ướt, giữ ẩm.' },
        { day: 20, task: 'Cấy lúa khi mạ cao 20-25cm, mật độ 25-30 cây/m².' },
        { day: 40, task: 'Bón thúc lần 1, tưới nước đều.' },
        { day: 60, task: 'Phòng trừ sâu bệnh, kiểm tra độ ẩm.' },
        { day: 90, task: 'Thu hoạch lúa khi chín đều.' }
      ],
      note: 'Tránh thời tiết quá lạnh hoặc mưa lớn kéo dài.'
    },
    {
      id: 'lua_he',
      season: 'Hè',
      months: 'Tháng 5 - Tháng 7',
      duration: 80,
      weather: 'Nhiệt độ 25-35°C, mưa nhiều, độ ẩm rất cao',
      summary: [
        'Chuẩn bị đất: Làm đất kỹ, thoát nước tốt để tránh ngập úng.',
        'Bón lót: 120 kg N/ha, 40-60 kg P₂O₅/ha.',
        'Gieo hạt: Chọn giống chịu hạn và ngập tốt.',
        'Cấy lúa: Giãn mật độ cấy để giảm áp lực ngập.',
        'Chăm sóc: Kiểm soát nước, phòng sâu bệnh do độ ẩm cao.',
        'Thu hoạch: Sau 80 ngày.'
      ],
      dailyTasks: [
        { day: 1, task: 'Cày đất, đảm bảo thoát nước tốt.' },
        { day: 2, task: 'Bón lót 120 kg N/ha, 40-60 kg P₂O₅/ha.' },
        { day: 3, task: 'Ngâm hạt giống chịu ngập 24h.' },
        { day: 4, task: 'Ủ hạt 48h, gieo mạ.' },
        { day: 20, task: 'Cấy lúa với mật độ thưa hơn.' },
        { day: 40, task: 'Bón thúc, kiểm soát nước tránh ngập.' },
        { day: 60, task: 'Phòng trừ sâu bệnh do độ ẩm cao.' },
        { day: 80, task: 'Thu hoạch lúa.' }
      ],
      note: 'Theo dõi dự báo mưa để tránh ngập.'
    }
  ],
  'Đậu tương': [
    {
      id: 'dau_xuan',
      season: 'Xuân',
      months: 'Tháng 2 - Tháng 5',
      duration: 90,
      weather: 'Nhiệt độ 18-25°C, mưa nhẹ',
      summary: [
        'Chuẩn bị đất: Làm đất tơi, pH 6-7, bón lót 1-2 tấn phân hữu cơ/ha.',
        'Gieo hạt: Gieo trực tiếp, khoảng cách 40x20cm.',
        'Chăm sóc: Tưới nước đều, bón thúc sau 20 ngày.',
        'Thu hoạch: Sau 70-90 ngày.'
      ],
      dailyTasks: [
        { day: 1, task: 'Làm đất tơi, điều chỉnh pH 6-7.' },
        { day: 2, task: 'Bón lót 1-2 tấn phân hữu cơ/ha.' },
        { day: 3, task: 'Gieo hạt trực tiếp, khoảng cách 40x20cm.' },
        { day: 20, task: 'Bón thúc lần 1, tưới nước đều.' },
        { day: 40, task: 'Kiểm tra sâu bệnh, tưới nước.' },
        { day: 90, task: 'Thu hoạch đậu tương.' }
      ],
      note: 'Tránh đất quá ẩm hoặc lạnh.'
    },
    {
      id: 'dau_he',
      season: 'Hè',
      months: 'Tháng 5 - Tháng 7',
      duration: 80,
      weather: 'Nhiệt độ 25-35°C, mưa nhiều',
      summary: [
        'Chuẩn bị đất: Đảm bảo thoát nước tốt.',
        'Gieo hạt: Chọn giống chịu ngập.',
        'Chăm sóc: Kiểm soát sâu bệnh do độ ẩm cao.',
        'Thu hoạch: Sau 60-80 ngày.'
      ],
      dailyTasks: [
        { day: 1, task: 'Làm đất, đảm bảo thoát nước tốt.' },
        { day: 2, task: 'Bón lót 1-2 tấn phân hữu cơ/ha.' },
        { day: 3, task: 'Gieo hạt giống chịu ngập, khoảng cách 40x20cm.' },
        { day: 20, task: 'Bón thúc, kiểm tra độ ẩm.' },
        { day: 40, task: 'Phòng trừ sâu bệnh do độ ẩm cao.' },
        { day: 80, task: 'Thu hoạch đậu tương.' }
      ],
      note: 'Tránh ngập úng kéo dài.'
    }
  ],
  'Khoai lang': [
    {
      id: 'khoai_he',
      season: 'Hè',
      months: 'Tháng 5 - Tháng 7',
      duration: 120,
      weather: 'Nhiệt độ 25-35°C, mưa vừa phải',
      summary: [
        'Chuẩn bị đất: Làm đất tơi, bón lót 2-3 tấn phân chuồng/ha.',
        'Gieo trồng: Trồng hom, khoảng cách 30x50cm.',
        'Chăm sóc: Tưới nước đều, bón thúc sau 30 ngày.',
        'Thu hoạch: Sau 90-120 ngày.'
      ],
      dailyTasks: [
        { day: 1, task: 'Làm đất tơi, bón 2-3 tấn phân chuồng/ha.' },
        { day: 2, task: 'Trồng hom khoai lang, khoảng cách 30x50cm.' },
        { day: 30, task: 'Bón thúc lần 1, tưới nước đều.' },
        { day: 60, task: 'Kiểm tra sâu bệnh, vun gốc.' },
        { day: 120, task: 'Thu hoạch khoai lang.' }
      ],
      note: 'Tránh mưa quá lớn gây úng.'
    },
    {
      id: 'khoai_thu',
      season: 'Thu',
      months: 'Tháng 8 - Tháng 10',
      duration: 120,
      weather: 'Nhiệt độ 20-30°C, mưa giảm',
      summary: [
        'Chuẩn bị đất: Làm đất nhẹ, bón lót 2 tấn phân hữu cơ/ha.',
        'Gieo trồng: Trồng hom, giữ ẩm đất.',
        'Chăm sóc: Tưới nước vừa phải.',
        'Thu hoạch: Sau 100-120 ngày.'
      ],
      dailyTasks: [
        { day: 1, task: 'Làm đất nhẹ, bón 2 tấn phân hữu cơ/ha.' },
        { day: 2, task: 'Trồng hom, giữ ẩm đất.' },
        { day: 30, task: 'Bón thúc, tưới nước vừa phải.' },
        { day: 60, task: 'Kiểm tra sâu bệnh, vun gốc.' },
        { day: 120, task: 'Thu hoạch khoai lang.' }
      ],
      note: 'Phù hợp với thời tiết mát mẻ.'
    }
  ]
};