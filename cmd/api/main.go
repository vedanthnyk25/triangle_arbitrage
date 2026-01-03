package main

import (
	"context"
	"encoding/json"
	"log"
	"os"
	"os/signal"
	"time"
	"trib/internal/models"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/redis/go-redis/v9"
)

func main() {
	// Setup Context with Graceful Shutdown
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()

	redisAddr := os.Getenv("REDIS_ADDR")
	if redisAddr == "" {
		redisAddr = "localhost:6379"
	}

	redisClient := redis.NewClient(&redis.Options{
		Addr: redisAddr,
	})

	if err := redisClient.Ping(ctx).Err(); err != nil {
		log.Fatalf("Redis Connection Error: %v", err)
	}
	defer redisClient.Close()

	app := fiber.New()

	app.Use(cors.New())

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.SendString("API is healthy")
	})

	app.Get("/opportunities", func(c *fiber.Ctx) error {
		val, err := redisClient.LRange(context.Background(), "arb:history", 0, 49).Result()
		if err != nil {
			return c.Status(500).SendString("Error fetching data: " + err.Error())
		}

		var opps []models.Opportunity
		for _, v := range val {
			var opp models.Opportunity
			if err := json.Unmarshal([]byte(v), &opp); err != nil {
				continue
			}
			opps = append(opps, opp)
		}
		if opps == nil {
			opps = []models.Opportunity{}
		}
		return c.JSON(opps)
	})

	go func() {
		log.Println("API server running on port 3000")
		if err := app.Listen(":3000"); err != nil {
			log.Panic(err)
		}
	}()

	<-ctx.Done()
	log.Println("Shutting down API server...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := app.ShutdownWithContext(shutdownCtx); err != nil {
		log.Printf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited properly")
}
