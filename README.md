# URL Shortener

A simple URL shortening service built with Node.js, Fastify, and SQLite.

## How It Works

The application allows users to create short links from long URLs.

1. The user submits a URL.
2. The application generates a unique 8-character short code.
3. The original URL and generated code are stored in SQLite.
4. Users can retrieve, update, and delete their links.
5. When someone visits a short URL, the application redirects them to the original URL.

## API Endpoints

### Create a Short Link

`POST /links`

Creates a new short link.

**Request Body:**

```json
{
  "url": "https://example.com/some/long/path"
}
```

**Response (201 Created):**

```json
{
  "code": "abc123",
  "url": "https://example.com/some/long/path"
}
```

### Get All Links

`GET /links`

Returns all stored links.

**Response (200 OK):**

```json
{
  "result": [
    {
      "code": "abc123",
      "url": "https://example.com"
    },
    {
      "code": "xyz789",
      "url": "https://google.com"
    }
  ]
}
```

### Get a Link

`GET /links/:code`

Returns information about a specific link.

**Example:**

`GET /links/abc123`

**Response (200 OK):**

```json
{
  "code": "abc123",
  "url": "https://example.com"
}
```

### Update a Link

`PATCH /links/:code`

Updates the destination URL of an existing short link.

**Request Body:**

```json
{
  "url": "https://new-example.com"
}
```

**Response (200 OK):**

```json
{
  "code": "abc123",
  "url": "https://new-example.com"
}
```

### Delete a Link

`DELETE /links/:code`

Deletes an existing short link.

**Response:**

- `204 No Content`: Link successfully deleted.
- `404 Not Found`: Link does not exist.

## URL Redirection

### Redirect to Original URL

`GET /:code`

Redirects the user to the original URL associated with the provided short code.

**Example:**

`GET /abc123`

**Response:**

`302 Found`

The user is redirected to the original destination URL.

## Error Handling

When a request fails, the API returns an appropriate HTTP status code along with a JSON error response.

**Example:**

```json
{
  "error": "Not Found"
}
```