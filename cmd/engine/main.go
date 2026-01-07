package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"strings"
	"time"

	"trib/internal/engine"
	"trib/internal/models"
	"trib/internal/trader"
	"trib/internal/ws"

	"github.com/redis/go-redis/v9"
	"github.com/shopspring/decimal"
)

func main() {
	// Setup Context with Graceful Shutdown
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	// Connect to Redis
	redisAddr := os.Getenv("REDIS_ADDR")
	if redisAddr == "" {
		redisAddr = "localhost:6379"
	}

	redisClient := redis.NewClient(&redis.Options{
		Addr: redisAddr,
	})

	// Fail fast if Redis is down
	if err := redisClient.Ping(ctx).Err(); err != nil {
		log.Fatalf("Redis Connection Error: %v", err)
	}
	defer redisClient.Close()
	log.Println("Connected to Redis successfully")

	tradeManager := trader.NewManager(redisClient)

	// Setup Pipeline
	tickerChan := make(chan models.BinanceTicker, 100)
	g := engine.NewGraph()

	// Define Symbols (Majors + Bridges)
	symbols := []string{
		// --- The Core Bridge---
		"btcusdt", "ethusdt", "ethbtc",

		// --- Tier 1 Alts (High Volume, Good Liquidity) ---
		"solusdt", "solbtc", "soleth", // Solana
		"bnbusdt", "bnbbtc", "bnbeth", // Binance Coin
		"xrpusdt", "xrpbtc", "xrpeth", // Ripple
		"adausdt", "adabtc", "adaeth", // Cardano
		"dogeusdt", "dogebtc", // Doge (No ETH pair usually)
		"ltcusdt", "ltcbtc", "ltceth", // Litecoin

		"linkusdt", "linkbtc", "linketh",
		"maticusdt", "maticbtc", "maticeth", // Polygon
	}

	// Start Ingestion
	go ws.Start(ctx, symbols, tickerChan)

	// Start Engine Loop
	go func() {
		log.Println("Engine started. Silent Mode (Waiting for Profit)...")

		for {
			select {
			case ticker := <-tickerChan:

				symbolUpper := strings.ToUpper(ticker.Symbol)

				// A. Parse Data
				bid, err := decimal.NewFromString(ticker.BidPrice)
				if err != nil {
					continue
				}
				ask, err := decimal.NewFromString(ticker.AskPrice)
				if err != nil {
					continue
				}

				base, quote := splitSymbol(symbolUpper)
				if quote == "" {
					continue
				}

				// B. Update Graph
				g.UpdatePrice(base, quote, bid, ask)

				monitorPath := []string{"USDT", "ETH", "BTC", "USDT"}
				monitorRate := g.CalculatePath(monitorPath)

				if !monitorRate.IsZero() {
					monitorPct := monitorRate.Sub(decimal.NewFromInt(1)).Mul(decimal.NewFromInt(100))

					monitorData := map[string]interface{}{
						"path":      monitorPath,
						"return":    monitorPct.StringFixed(4),
						"timestamp": time.Now().UnixMilli(),
					}

					data, _ := json.Marshal(monitorData)
					redisClient.Set(context.Background(), "dashboard:monitor", data, 0)

					// C. Check Algorithm
					path, _ := g.FindArbitrage("USDT")

					if path != nil {
						profit, isProfitable := g.VerifyProfit(path)

						if isProfitable {

							pct := profit.Sub(decimal.NewFromInt(1)).Mul(decimal.NewFromInt(100))

							log.Printf("PROFIT FOUND! Path: %v | Return: %s%%", path, pct.StringFixed(4))

							// D. Create Payload
							opp := models.Opportunity{
								Path:      path,
								ProfitPct: pct.StringFixed(4),
								Timestamp: time.Now().UnixMilli(),
							}

							go tradeManager.Execute(ctx, opp)

							data, err := json.Marshal(opp)
							if err != nil {
								log.Printf(" JSON Error: %v", err)
								continue
							}

							// E. Push to Redis (Atomic Pipeline)
							pipe := redisClient.Pipeline()
							pipe.LPush(ctx, "arb:history", data)
							pipe.LTrim(ctx, "arb:history", 0, 999) // Keep list size capped at 1000
							_, err = pipe.Exec(ctx)

							if err != nil {
								log.Printf("Redis Write Error: %v", err)
							}
						}
					}
				}

			case <-ctx.Done():
				log.Println("Engine loop stopping...")
				return
			}
		}
	}()

	fmt.Println("Bot is running. Press Ctrl+C to exit.")
	<-ctx.Done()
	log.Println("Shutdown complete.")
}

func splitSymbol(symbol string) (string, string) {
	quotes := []string{"USDT", "BTC", "ETH", "BNB", "DAI"}
	for _, q := range quotes {
		if len(symbol) > len(q) && symbol[len(symbol)-len(q):] == q {
			return symbol[:len(symbol)-len(q)], q
		}
	}
	return symbol, ""
}
