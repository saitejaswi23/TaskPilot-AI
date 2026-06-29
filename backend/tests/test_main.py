from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_authenticated_task_flow_uses_token_identity():
    login_response = client.post('/auth/login', json={'email': 'demo@example.com', 'password': 'secret'})
    assert login_response.status_code == 200
    token = login_response.json()['token']

    create_response = client.post(
        '/tasks',
        json={'title': 'Ship feature', 'description': 'Demo task', 'category': 'Work', 'priority': 'High', 'deadline': '', 'status': 'pending'},
        headers={'Authorization': f'Bearer {token}'},
    )
    assert create_response.status_code == 200

    list_response = client.get('/tasks', headers={'Authorization': f'Bearer {token}'})
    assert list_response.status_code == 200
    tasks = list_response.json()
    assert len(tasks) == 1
    assert tasks[0]['userId'] == 'demo@example.com'


def test_register_then_login_with_same_password():
    register_response = client.post('/auth/register', json={'email': 'new-user@example.com', 'password': 'strong-pass'})
    assert register_response.status_code == 200

    login_response = client.post('/auth/login', json={'email': 'new-user@example.com', 'password': 'strong-pass'})
    assert login_response.status_code == 200

    wrong_password_response = client.post('/auth/login', json={'email': 'new-user@example.com', 'password': 'wrong-pass'})
    assert wrong_password_response.status_code == 401
