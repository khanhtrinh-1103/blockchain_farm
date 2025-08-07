const express = require('express');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');
const cors = require('cors');

const app = express();
app.use(cors()); // Cho phép yêu cầu từ React Native
app.use(express.json());

// Thông tin kết nối InfluxDB
const url = 'http://192.168.1.207:8086';
const token = 'SIaDkRDALGJOXJV_h5xhsewC3va-2mAfjNyXRF46pZfmHxqcBORzNR3NG4-JVQuov3DaIZFJF1DpheUisg22MA==';
const org = 'EG Group';
const bucket = 'IoT';

// Tạo client InfluxDB
const client = new InfluxDB({ url, token });
const queryApi = client.getQueryApi(org);

// API endpoint để lấy dữ liệu sensor
app.get('/api/sensor-data', async (req, res) => {
    try {
        const fluxQuery = `
            from(bucket: "${bucket}")
                |> range(start: -24h)
                |> filter(fn: (r) => r._measurement == "temperature" or r._measurement == "soil_moisture" or r._measurement == "air_humidity" or r._measurement == "light" or r._measurement == "rainfall")
                |> filter(fn: (r) => r._field == "value")
                |> last()
        `;

        const results = {};
        await queryApi.queryRows(fluxQuery, {
            next(row, tableMeta) {
                const o = tableMeta.toObject(row);
                results[o._measurement] = o._value;
            },
            error(error) {
                console.error('Lỗi khi truy vấn:', error);
                res.status(500).json({ success: false, error: error.message });
            },
            complete() {
                res.json({
                    success: true,
                    data: {
                        soil_moisture: results.soil_moisture || 0,
                        air_humidity: results.air_humidity || 0,
                        air_temp: results.temperature || 0,
                        light: results.light || 0,
                        rainfall: results.rainfall || 0,
                    },
                });
            },
        });
    } catch (error) {
        console.error('Lỗi khi lấy dữ liệu:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Khởi động server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server chạy trên cổng ${PORT}`);
});