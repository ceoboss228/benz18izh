// Sample data for gas stations
const stationsData = [
    {
        id: 1,
        name: 'АЗС Роснефть №1',
        address: 'Ул. Кутузова, 15',
        lat: 55.7558,
        lng: 37.6173,
        status: 'available',
        fuels: ['ai92', 'ai95', 'diesel'],
        comment: 'Все виды топлива в наличии',
        updated: '5 минут назад'
    },
    {
        id: 2,
        name: 'АЗС Лукойл №5',
        address: 'Ул. Победы, 42',
        lat: 55.7480,
        lng: 37.6200,
        status: 'queue',
        fuels: ['ai92', 'ai95'],
        comment: 'Большая очередь, ждите 30 минут',
        updated: '10 минут назад'
    },
    {
        id: 3,
        name: 'АЗС Shell №3',
        address: 'Пр. Мира, 88',
        lat: 55.7650,
        lng: 37.6100,
        status: 'empty',
        fuels: [],
        comment: 'Нет топлива, ожидается доставка',
        updated: '2 минуты назад'
    },
    {
        id: 4,
        name: 'АЗС Газпромнефть №2',
        address: 'Ул. Ленина, 25',
        lat: 55.7600,
        lng: 37.6250,
        status: 'available',
        fuels: ['ai92', 'ai95', 'diesel'],
        comment: 'Топливо в наличии, цена обычная',
        updated: '3 минуты назад'
    },
    {
        id: 5,
        name: 'АЗС Татнефть №1',
        address: 'Пр. Октября, 60',
        lat: 55.7500,
        lng: 37.6150,
        status: 'queue',
        fuels: ['ai92'],
        comment: 'Только АИ-92, очередь 15 машин',
        updated: '1 минуту назад'
    }
];

let map;
let markers = [];
let currentStations = [...stationsData];
let userLocation = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initEventListeners();
    renderStations();
    loadStations();
});

// Initialize Leaflet Map
function initMap() {
    map = L.map('map').setView([55.7558, 37.6173], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Get user location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                map.setView([userLocation.lat, userLocation.lng], 13);
                addUserMarker();
            },
            (error) => {
                console.log('Геолокация недоступна');
            }
        );
    }
}

// Add user location marker
function addUserMarker() {
    if (userLocation) {
        L.circleMarker([userLocation.lat, userLocation.lng], {
            radius: 8,
            fillColor: '#ff6b35',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(map).bindPopup('Вы находитесь здесь');
    }
}

// Load stations on map
function loadStations() {
    clearMarkers();
    
    currentStations.forEach(station => {
        const statusColor = getStatusColor(station.status);
        const icon = L.divIcon({
            html: `<div style="background: ${statusColor}; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                <i class="fas fa-gas-pump"></i>
            </div>`,
            iconSize: [35, 35],
            className: 'station-marker'
        });

        const marker = L.marker([station.lat, station.lng], { icon })
            .addTo(map)
            .bindPopup(getStationPopup(station));

        marker.on('click', () => {
            showStationDetails(station);
        });

        markers.push(marker);
    });
}

// Get status color
function getStatusColor(status) {
    const colors = {
        'available': '#28a745',
        'queue': '#ffc107',
        'empty': '#dc3545'
    };
    return colors[status] || '#6c757d';
}

// Get status text
function getStatusText(status) {
    const texts = {
        'available': 'Есть топливо',
        'queue': 'Очередь',
        'empty': 'Нет топлива'
    };
    return texts[status] || 'Неизвестно';
}

// Get station popup HTML
function getStationPopup(station) {
    return `
        <div class="popup-content">
            <h4>${station.name}</h4>
            <p><i class="fas fa-map-marker-alt"></i> ${station.address}</p>
            <p><span class="status ${station.status}">${getStatusText(station.status)}</span></p>
            <p><small>${station.updated}</small></p>
        </div>
    `;
}

// Clear all markers
function clearMarkers() {
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
}

// Render stations in sidebar
function renderStations() {
    const list = document.getElementById('stationsList');
    list.innerHTML = '';

    if (currentStations.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #999;">Нет результатов</p>';
        return;
    }

    currentStations.slice(0, 5).forEach(station => {
        const item = document.createElement('div');
        item.className = 'station-item';
        item.innerHTML = `
            <div class="station-header">
                <h4>${station.name}</h4>
                <span class="status ${station.status}">${getStatusText(station.status)}</span>
            </div>
            <p class="station-info">${station.address}</p>
            <p class="station-distance">
                <i class="fas fa-clock"></i> ${station.updated}
            </p>
        `;
        item.addEventListener('click', () => {
            showStationDetails(station);
            map.setView([station.lat, station.lng], 15);
        });
        list.appendChild(item);
    });
}

// Show station details in modal
function showStationDetails(station) {
    const modal = document.getElementById('stationDetailsModal');
    const detailsDiv = document.getElementById('stationDetails');

    const fuelsText = station.fuels.length > 0 
        ? station.fuels.map(f => {
            const fuelNames = { 'ai92': 'АИ-92', 'ai95': 'АИ-95', 'diesel': 'Дизель' };
            return fuelNames[f];
        }).join(', ')
        : 'Не доступно';

    detailsDiv.innerHTML = `
        <h3>${station.name}</h3>
        <div style="margin-top: 1.5rem;">
            <p><strong>Адрес:</strong> ${station.address}</p>
            <p><strong>Статус:</strong> <span class="status ${station.status}">${getStatusText(station.status)}</span></p>
            <p><strong>Доступное топливо:</strong> ${fuelsText}</p>
            <p><strong>Комментарий:</strong> ${station.comment}</p>
            <p><strong>Обновлено:</strong> ${station.updated}</p>
            <div style="margin-top: 1.5rem; display: flex; gap: 1rem;">
                <button class="btn-submit" onclick="updateStationStatus(${station.id})">
                    <i class="fas fa-refresh"></i> Обновить статус
                </button>
                <button class="btn-submit" style="background: #6c757d;" onclick="reportIssue(${station.id})">
                    <i class="fas fa-exclamation-triangle"></i> Сообщить об ошибке
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// Update station status
function updateStationStatus(stationId) {
    alert('Статус обновлен! Спасибо за информацию.');
    document.getElementById('stationDetailsModal').classList.remove('active');
}

// Report issue
function reportIssue(stationId) {
    alert('Спасибо за сообщение! Мы проверим информацию.');
    document.getElementById('stationDetailsModal').classList.remove('active');
}

// Initialize event listeners
function initEventListeners() {
    // Add station button
    document.getElementById('addStationBtn').addEventListener('click', () => {
        document.getElementById('addStationModal').classList.add('active');
    });

    // Add station form submit
    document.getElementById('addStationForm').addEventListener('submit', (e) => {
        e.preventDefault();
        addNewStation();
    });

    // Search input
    document.querySelector('.search-input').addEventListener('input', (e) => {
        filterStations(e.target.value);
    });

    // Status filters
    document.querySelectorAll('[data-filter]').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    // Fuel type filters
    document.querySelectorAll('[data-fuel]').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    // Locate button
    document.querySelector('.btn-locate').addEventListener('click', () => {
        if (userLocation) {
            map.setView([userLocation.lat, userLocation.lng], 14);
        } else {
            alert('Геолокация недоступна');
        }
    });

    // Close modals
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });

    // Close modal by clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// Add new station
function addNewStation() {
    const name = document.getElementById('stationName').value;
    const address = document.getElementById('stationAddress').value;
    const status = document.getElementById('stationStatus').value;
    const comment = document.getElementById('stationComment').value;

    const fuels = [];
    document.querySelectorAll('[name="fuel"]:checked').forEach(checkbox => {
        fuels.push(checkbox.value);
    });

    if (!name || !address || !status || fuels.length === 0) {
        alert('Заполните все обязательные поля');
        return;
    }

    const newStation = {
        id: stationsData.length + 1,
        name,
        address,
        status,
        fuels,
        comment: comment || 'Пользовательская информация',
        lat: 55.7558 + (Math.random() - 0.5) * 0.1,
        lng: 37.6173 + (Math.random() - 0.5) * 0.1,
        updated: 'только что'
    };

    stationsData.push(newStation);
    currentStations.push(newStation);

    // Reset form
    document.getElementById('addStationForm').reset();
    document.getElementById('addStationModal').classList.remove('active');

    // Update map and list
    loadStations();
    renderStations();

    alert('АЗС добавлена! Спасибо за информацию.');
}

// Filter stations by search
function filterStations(query) {
    if (!query.trim()) {
        currentStations = [...stationsData];
    } else {
        const searchQuery = query.toLowerCase();
        currentStations = stationsData.filter(station => 
            station.name.toLowerCase().includes(searchQuery) ||
            station.address.toLowerCase().includes(searchQuery)
        );
    }

    applyFilters();
}

// Apply all filters
function applyFilters() {
    // Get selected filters
    const selectedStatuses = [];
    document.querySelectorAll('[data-filter]:checked').forEach(checkbox => {
        selectedStatuses.push(checkbox.getAttribute('data-filter'));
    });

    const selectedFuels = [];
    document.querySelectorAll('[data-fuel]:checked').forEach(checkbox => {
        selectedFuels.push(checkbox.getAttribute('data-fuel'));
    });

    // Filter stations
    currentStations = stationsData.filter(station => {
        const statusMatch = selectedStatuses.includes(station.status);
        const fuelMatch = selectedFuels.length === 0 || 
                         station.fuels.some(fuel => selectedFuels.includes(fuel));
        return statusMatch && fuelMatch;
    });

    // Re-render
    loadStations();
    renderStations();
}