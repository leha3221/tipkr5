const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Главная страница - HTML прямо в коде
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Калькулятор ИМТ - Простой и рабочий</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
            }
            .container {
                background: white;
                border-radius: 15px;
                padding: 30px;
                width: 100%;
                max-width: 500px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            }
            h1 {
                color: #2c3e50;
                text-align: center;
                margin-bottom: 10px;
                font-size: 2em;
            }
            .subtitle {
                color: #666;
                text-align: center;
                margin-bottom: 30px;
            }
            .form-group {
                margin-bottom: 20px;
            }
            label {
                display: block;
                margin-bottom: 8px;
                font-weight: 600;
                color: #2c3e50;
            }
            input {
                width: 100%;
                padding: 12px 15px;
                border: 2px solid #ddd;
                border-radius: 8px;
                font-size: 16px;
                transition: border-color 0.3s;
            }
            input:focus {
                outline: none;
                border-color: #667eea;
            }
            .btn {
                background: #667eea;
                color: white;
                border: none;
                padding: 14px;
                border-radius: 8px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                width: 100%;
                transition: background 0.3s;
                margin-top: 10px;
            }
            .btn:hover {
                background: #5a67d8;
            }
            .result {
                margin-top: 25px;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
                display: none;
            }
            .result.show {
                display: block;
                animation: fadeIn 0.5s;
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .bmi-value {
                font-size: 2.5em;
                font-weight: bold;
                text-align: center;
                color: #2c3e50;
                margin: 10px 0;
            }
            .category {
                font-size: 1.2em;
                font-weight: 600;
                text-align: center;
                padding: 8px;
                border-radius: 6px;
                margin: 10px 0;
            }
            .details {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-top: 15px;
            }
            .detail-item {
                background: white;
                padding: 12px;
                border-radius: 6px;
                text-align: center;
            }
            .detail-label {
                font-size: 0.9em;
                color: #666;
            }
            .detail-value {
                font-size: 1.2em;
                font-weight: 600;
                color: #2c3e50;
            }
            .api-info {
                margin-top: 30px;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
            }
            .code {
                background: #2c3e50;
                color: white;
                padding: 12px;
                border-radius: 6px;
                font-family: monospace;
                overflow-x: auto;
                margin: 10px 0;
                font-size: 14px;
            }
            footer {
                text-align: center;
                margin-top: 20px;
                padding-top: 20px;
                border-top: 1px solid #eee;
                color: #666;
                font-size: 0.9em;
            }
            .error {
                background: #ffebee;
                color: #c62828;
                padding: 12px;
                border-radius: 6px;
                margin: 10px 0;
                display: none;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🧮 Калькулятор ИМТ</h1>
            <p class="subtitle">Рассчитайте индекс массы тела онлайн</p>
            
            <form id="bmiForm">
                <div class="form-group">
                    <label for="weight">Вес (кг):</label>
                    <input type="number" id="weight" placeholder="Например: 70" step="0.1" required>
                </div>
                
                <div class="form-group">
                    <label for="height">Рост (см):</label>
                    <input type="number" id="height" placeholder="Например: 175" required>
                </div>
                
                <button type="submit" class="btn">Рассчитать ИМТ</button>
            </form>
            
            <div id="error" class="error"></div>
            
            <div id="result" class="result">
                <h3>Результаты расчета</h3>
                <div class="bmi-value" id="bmiValue">-</div>
                <div class="category" id="bmiCategory"></div>
                
                <div class="details">
                    <div class="detail-item">
                        <div class="detail-label">Вес</div>
                        <div class="detail-value" id="resultWeight">- кг</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Рост</div>
                        <div class="detail-value" id="resultHeight">- см</div>
                    </div>
                </div>
            </div>
            
            <div class="api-info">
                <h3>💡 API информация</h3>
                <p>GET запрос:</p>
                <div class="code">GET /api/calculate?weight=70&height=175</div>
                
                <p>POST запрос:</p>
                <div class="code">POST /api/calculate
Content-Type: application/json

{
  "weight": 70,
  "height": 175
}</div>
                
                <p>Примеры:</p>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li><a href="/api/calculate?weight=70&height=175" target="_blank">Пример 1</a></li>
                    <li><a href="/api/calculate?weight=90&height=180" target="_blank">Пример 2</a></li>
                    <li><a href="/api/test" target="_blank">Тест API</a></li>
                </ul>
            </div>
            
            <footer>
                <p>© 2024 Калькулятор ИМТ</p>
                <p>ИМТ = вес (кг) / (рост (м))²</p>
            </footer>
        </div>

        <script>
            document.getElementById('bmiForm').addEventListener('submit', async function(e) {
                e.preventDefault();
                
                // Скрываем ошибку
                document.getElementById('error').style.display = 'none';
                
                // Получаем значения
                const weight = document.getElementById('weight').value.trim();
                const height = document.getElementById('height').value.trim();
                
                // Проверка
                if (!weight || !height) {
                    showError('Пожалуйста, введите вес и рост');
                    return;
                }
                
                const w = parseFloat(weight);
                const h = parseFloat(height);
                
                if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
                    showError('Вес и рост должны быть положительными числами');
                    return;
                }
                
                // Кнопка загрузки
                const btn = e.target.querySelector('button');
                const originalText = btn.textContent;
                btn.textContent = 'Рассчитываем...';
                btn.disabled = true;
                
                try {
                    // Отправляем POST запрос
                    const response = await fetch('/api/calculate', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ weight: w, height: h })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        // Показываем результат
                        document.getElementById('bmiValue').textContent = result.bmi;
                        document.getElementById('bmiCategory').textContent = result.category;
                        document.getElementById('bmiCategory').style.backgroundColor = getColorForBMI(result.bmi);
                        document.getElementById('resultWeight').textContent = result.weight + ' кг';
                        document.getElementById('resultHeight').textContent = result.height + ' см';
                        
                        // Показываем блок результатов
                        document.getElementById('result').classList.add('show');
                    } else {
                        showError(result.message || 'Ошибка сервера');
                    }
                    
                } catch (error) {
                    showError('Ошибка сети: ' + error.message);
                } finally {
                    // Восстанавливаем кнопку
                    btn.textContent = originalText;
                    btn.disabled = false;
                }
            });
            
            function showError(message) {
                const errorDiv = document.getElementById('error');
                errorDiv.textContent = 'Ошибка: ' + message;
                errorDiv.style.display = 'block';
                document.getElementById('result').classList.remove('show');
            }
            
            function getColorForBMI(bmi) {
                if (bmi < 18.5) return '#3498db';     // синий
                if (bmi < 25) return '#2ecc71';       // зеленый
                if (bmi < 30) return '#f39c12';       // желтый
                return '#e74c3c';                     // красный
            }
            
            // Автозаполнение из URL параметров
            document.addEventListener('DOMContentLoaded', function() {
                const urlParams = new URLSearchParams(window.location.search);
                const weight = urlParams.get('weight');
                const height = urlParams.get('height');
                
                if (weight && height) {
                    document.getElementById('weight').value = weight;
                    document.getElementById('height').value = height;
                    
                    // Автоматически отправляем форму через 0.5 секунды
                    setTimeout(() => {
                        document.getElementById('bmiForm').dispatchEvent(new Event('submit'));
                    }, 500);
                }
            });
        </script>
    </body>
    </html>
  `);
});

// API для расчета ИМТ (GET)
app.get('/api/calculate', (req, res) => {
  console.log('GET запрос на /api/calculate:', req.query);
  
  const { weight, height } = req.query;
  
  if (!weight || !height) {
    return res.status(400).json({
      success: false,
      message: 'Добавьте параметры weight и height в URL',
      example: '/api/calculate?weight=70&height=175'
    });
  }
  
  const w = parseFloat(weight);
  const h = parseFloat(height) / 100;
  
  if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Вес и рост должны быть положительными числами'
    });
  }
  
  const bmi = w / (h * h);
  const rounded = Math.round(bmi * 100) / 100;
  
  let category = '';
  if (bmi < 18.5) category = 'Недостаточный вес';
  else if (bmi < 25) category = 'Нормальный вес';
  else if (bmi < 30) category = 'Избыточный вес';
  else category = 'Ожирение';
  
  const response = {
    success: true,
    bmi: rounded,
    category,
    weight: w,
    height: h * 100,
    message: 'Расчет выполнен успешно',
    formula: 'ИМТ = вес (кг) / (рост (м))²'
  };
  
  console.log('Отправляем ответ:', response);
  res.json(response);
});

// API для расчета ИМТ (POST)
app.post('/api/calculate', (req, res) => {
  console.log('POST запрос на /api/calculate:', req.body);
  
  const { weight, height } = req.body;
  
  if (!weight || !height) {
    return res.status(400).json({
      success: false,
      message: 'Отправьте JSON с weight и height',
      example: '{"weight": 70, "height": 175}'
    });
  }
  
  const w = parseFloat(weight);
  const h = parseFloat(height) / 100;
  
  if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Вес и рост должны быть положительными числами'
    });
  }
  
  const bmi = w / (h * h);
  const rounded = Math.round(bmi * 100) / 100;
  
  let category = '';
  if (bmi < 18.5) category = 'Недостаточный вес';
  else if (bmi < 25) category = 'Нормальный вес';
  else if (bmi < 30) category = 'Избыточный вес';
  else category = 'Ожирение';
  
  const response = {
    success: true,
    bmi: rounded,
    category,
    weight: w,
    height: h * 100,
    message: 'Расчет выполнен успешно',
    formula: 'ИМТ = вес (кг) / (рост (м))²'
  };
  
  console.log('Отправляем ответ:', response);
  res.json(response);
});

// Тестовый маршрут
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: '✅ API работает корректно!',
    timestamp: new Date().toISOString(),
    server: 'Express.js',
    endpoints: [
      'GET  /                     - Главная страница',
      'GET  /api/calculate        - Расчет ИМТ (через query параметры)',
      'POST /api/calculate        - Расчет ИМТ (через JSON тело)',
      'GET  /api/test             - Тест API'
    ],
    examples: [
      '/api/calculate?weight=70&height=175',
      '/api/calculate?weight=90&height=180',
      '/api/calculate?weight=55&height=165'
    ]
  });
});

// Статус сервера
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    nodeVersion: process.version
  });
});

// Обработка 404 - только для API маршрутов
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint не найден',
    hint: 'Попробуйте /api/calculate?weight=70&height=175',
    availableEndpoints: [
      '/api/calculate',
      '/api/test', 
      '/api/status'
    ]
  });
});

// Для всех остальных маршрутов - возвращаем главную страницу
app.get('*', (req, res) => {
  res.redirect('/');
});

// Запуск сервера
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🚀 СЕРВЕР УСПЕШНО ЗАПУЩЕН!');
  console.log('='.repeat(50));
  console.log(`📍 Главная страница:`);
  console.log(`   http://localhost:${PORT}`);
  console.log('');
  console.log(`📊 API эндпоинты:`);
  console.log(`   GET запрос:  http://localhost:${PORT}/api/calculate?weight=70&height=175`);
  console.log(`   Тест API:    http://localhost:${PORT}/api/test`);
  console.log(`   Статус:      http://localhost:${PORT}/api/status`);
  console.log('');
  console.log(`💡 Примеры использования:`);
  console.log(`   curl "http://localhost:${PORT}/api/calculate?weight=70&height=175"`);
  console.log(`   curl -X POST http://localhost:${PORT}/api/calculate \\
     -H "Content-Type: application/json" \\
     -d '{"weight":70,"height":175}'`);
  console.log('='.repeat(50));
  console.log('✅ ВСЁ ГОТОВО! Откройте браузер и перейдите по адресу выше.');
  console.log('='.repeat(50));
});