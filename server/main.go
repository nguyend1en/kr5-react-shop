// Учебный backend для SPA PINOUT (Go 1.22+, только стандартная библиотека).
//
// Читает тот же файл public/products.json, что и mock-режим фронтенда,
// и отдаёт его через API:
//
//	GET /api/products             — список товаров (?q=, ?category=, ?sort=, ?price-to=)
//	GET /api/products/{productId} — один товар или 404
//
// Запуск из корня проекта:  go run ./server  →  http://127.0.0.1:8080/api/products
// Фронтенд подключается через переменную VITE_API_URL=http://127.0.0.1:8080/api
package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
	"time"
)

type Product struct {
	ID          int      `json:"id"`
	Slug        string   `json:"slug"`
	Title       string   `json:"title"`
	Category    string   `json:"category"`
	Price       int      `json:"price"`
	OldPrice    int      `json:"oldPrice"`
	IsAvailable bool     `json:"isAvailable"`
	Rating      float64  `json:"rating"`
	Badge       string   `json:"badge"`
	Description string   `json:"description"`
	Specs       []string `json:"specs"`
	Tags        []string `json:"tags"`
}

func loadProducts(path string) ([]Product, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var products []Product
	err = json.Unmarshal(data, &products)
	return products, err
}

// filterProducts возвращает новый срез: исходный каталог не меняется.
func filterProducts(all []Product, query, category, order string, priceTo int) []Product {
	query = strings.ToLower(strings.TrimSpace(query))
	list := make([]Product, 0, len(all))
	for _, p := range all {
		if query != "" && !strings.Contains(strings.ToLower(p.Title), query) {
			continue
		}
		if category != "" && category != "all" && p.Category != category {
			continue
		}
		if priceTo > 0 && p.Price > priceTo {
			continue
		}
		list = append(list, p)
	}
	switch order {
	case "price-asc":
		sort.SliceStable(list, func(i, j int) bool { return list[i].Price < list[j].Price })
	case "price-desc":
		sort.SliceStable(list, func(i, j int) bool { return list[i].Price > list[j].Price })
	case "rating-desc":
		sort.SliceStable(list, func(i, j int) bool { return list[i].Rating > list[j].Rating })
	}
	return list
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("ответ JSON: %v", err)
	}
}

// cors разрешает запросы с dev-сервера Vite (другой порт = другой origin).
func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	products, err := loadProducts("public/products.json")
	if err != nil {
		log.Fatalf("не удалось прочитать каталог (запускайте из корня проекта): %v", err)
	}

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/products", func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		priceTo, _ := strconv.Atoi(q.Get("price-to"))
		writeJSON(w, http.StatusOK, filterProducts(products, q.Get("q"), q.Get("category"), q.Get("sort"), priceTo))
	})

	mux.HandleFunc("GET /api/products/{productId}", func(w http.ResponseWriter, r *http.Request) {
		id, err := strconv.Atoi(r.PathValue("productId"))
		if err == nil {
			for _, p := range products {
				if p.ID == id {
					writeJSON(w, http.StatusOK, p)
					return
				}
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "Товар не найден"})
	})

	server := &http.Server{
		Addr:              "127.0.0.1:8080",
		Handler:           cors(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Printf("PINOUT API: http://%s/api/products (товаров: %d)", server.Addr, len(products))
	log.Fatal(server.ListenAndServe())
}
