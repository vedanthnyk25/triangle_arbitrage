package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"time"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

// Matches your internal/models/trade.go struct
type Trade struct {
	ID        string   `json:"id"`
	Path      []string `json:"path"`
	ProfitUSD string   `json:"profit_usd"`
	Balance   string   `json:"balance"`
	Cost      string   `json:"cost"`
	Timestamp int64    `json:"timestamp"`
}

func main() {
	// 1. Connect to Redis (Assumes localhost since you run this script from your machine)
	rdb := redis.NewClient(&redis.Options{
		Addr: "localhost:6379", 
	})
	ctx := context.Background()

	// 2. Set a Realistic Wallet Balance
	rdb.Set(ctx, "wallet:usdt", "100024.50", 0)

	// 3. Define some "Mock" Trades
	trades := []Trade{
		{
			ID:        uuid.New().String(),
			Path:      []string{"USDT", "SOL", "BTC", "USDT"},
			ProfitUSD: "1.2500",
			Balance:   "100024.50",
			Cost:      "100.00",
			Timestamp: time.Now().UnixMilli(),
		},
		{
			ID:        uuid.New().String(),
			Path:      []string{"USDT", "XRP", "ETH", "USDT"},
			ProfitUSD: "0.4500",
			Balance:   "100023.25",
			Cost:      "100.00",
			Timestamp: time.Now().Add(-5 * time.Second).UnixMilli(),
		},
		{
			ID:        uuid.New().String(),
			Path:      []string{"USDT", "BNB", "BTC", "USDT"},
			ProfitUSD: "0.8800",
			Balance:   "100022.80",
			Cost:      "100.00",
			Timestamp: time.Now().Add(-12 * time.Second).UnixMilli(),
		},
	}

	// 4. Inject into Redis
	if err := rdb.Ping(ctx).Err(); err != nil {
		log.Fatalf("Could not connect to Redis: %v", err)
	}

	// Clean old history so you see fresh data
	rdb.Del(ctx, "trade:history")

	// Push trades (Reverse order so newest is first)
	for i := len(trades) - 1; i >= 0; i-- {
		data, _ := json.Marshal(trades[i])
		rdb.LPush(ctx, "trade:history", data)
	}

	fmt.Println("Success! Injected Mock Trades. Refresh your Frontend.")
}
