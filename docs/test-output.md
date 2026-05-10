## POST /pet
**Leírás:** Egy új kisállat regisztrálása az áruházba.

### Paraméterek
| Név | Típus | Kötelező | Leírás |
|---|---|---|---|
| `id` | integer | Nem | A kisállat egyedi azonosítója. |
| `name` | string | Igen | A kisállat neve. |
| `category` | object | Nem | A kisállat kategóriája. |
| `category.id` | integer | Nem | A kategória azonosítója. |
| `category.name` | string | Nem | A kategória neve. |
| `photoUrls` | array | Igen | A kisállat fényképének URL-jei. |
| `tags` | array | Nem | A kisállathoz tartozó címkék. |
| `tags.id` | integer | Nem | A címke azonosítója. |
| `tags.name` | string | Nem | A címke neve. |
| `status` | string | Nem | A kisállat státusza (pl. "available", "pending", "sold"). |

### Response
| Kód | Leírás | Tartalom |
|---|---|---|
| 200 | Sikeres művelet | A létrehozott kisállat adatai. |
| 405 | Érvénytelen bemenet | Hibaüzenet a helytelen bemeneti adatokról. |

### Hibakódok
* **405 (Invalid Input):** Az egyik kötelező mező hiányzik, vagy érvénytelen formátumban van megadva.

### Példák

#### cURL
```bash
curl -X POST \
  http://your-api-domain.com/pet \
  -H 'Content-Type: application/json' \
  -d '{
    "id": 1,
    "name": "Füles",
    "category": {
      "id": 1,
      "name": "Kutya"
    },
    "photoUrls": [
      "http://example.com/puppy.jpg"
    ],
    "tags": [
      {
        "id": 0,
        "name": "kölyök"
      }
    ],
    "status": "available"
  }'
```

#### Python requests
```python
import requests
import json

url = "http://your-api-domain.com/pet"
payload = {
    "id": 1,
    "name": "Füles",
    "category": {
        "id": 1,
        "name": "Kutya"
    },
    "photoUrls": [
        "http://example.com/puppy.jpg"
    ],
    "tags": [
        {
            "id": 0,
            "name": "kölyök"
        }
    ],
    "status": "available"
}
headers = {
    'Content-Type': 'application/json'
}

response = requests.post(url, data=json.dumps(payload), headers=headers)

print(response.status_code)
print(response.json())
```