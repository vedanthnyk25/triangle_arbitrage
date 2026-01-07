package trader

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"sync"
	"time"
	"trib/internal/models"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/shopspring/decimal"
)

const (
	InitialBalance  = 100000.0
	TradeAmount     = 100.0
	RedisKeyBalance = "wallet:usdt"
	RedisKeyHistory = "trade:history"
)

type Manager struct {
	rdb *redis.Client
	mu  sync.Mutex
}

func NewManager(rdb *redis.Client) *Manager {

	ctx := context.Background()

	exists, _ := rdb.Exists(ctx, RedisKeyBalance).Result()

	if exists == 0 {
		fmt.Printf("Setting initial balance: %.2f", InitialBalance)
		rdb.Set(ctx, RedisKeyBalance, InitialBalance, 0)
	}

	return &Manager{rdb: rdb}
}

func (m *Manager) Execute(ctx context.Context, opp models.Opportunity) {

	m.mu.Lock()
	defer m.mu.Unlock()

	balStr, err := m.rdb.Get(ctx, RedisKeyBalance).Result()
	if err != nil {
		log.Printf("Error getting balance: %v\n", err)
		return
	}

	balance, _ := decimal.NewFromString(balStr)

	tradeAmt := decimal.NewFromFloat(TradeAmount)

	if balance.LessThan(tradeAmt) {
		log.Printf("Insufficient balance to execute trade. Current balance: %s\n", balance.String())
		return
	}

	profitPctStr := opp.ProfitPct
	profitPct, _ := decimal.NewFromString(profitPctStr)

	profit := tradeAmt.Mul(profitPct).Div(decimal.NewFromInt(100))

	newBalance := balance.Sub(tradeAmt).Add(tradeAmt).Add(profit)

	err = m.rdb.Set(ctx, RedisKeyBalance, newBalance.StringFixed(2), 0).Err()
	if err != nil {
		log.Printf("Failed to update the wallet: +%v", err)
	}

	trade := models.Trade{
		ID:        uuid.New().String(),
		Path:      opp.Path,
		ProfitUSD: profit.StringFixed(4),
		Balance:   newBalance.StringFixed(2),
		Cost: tradeAmt.StringFixed(2),
		Timestamp: time.Now().UnixMilli(),
	}

	data, err:= json.Marshal(trade)
	m.rdb.LPush(ctx, RedisKeyHistory, data)
	m.rdb.LTrim(ctx, RedisKeyHistory, 0, 99)
	
	log.Println("Trade executed successfully:")
	log.Printf("Cost: %v | Profit: %v | Balance: %v", tradeAmt, profit, newBalance)
}
