package engine

import (
    "testing"
    "github.com/shopspring/decimal"
)

func TestArbitrageDetection(t *testing.T) {
    g := NewGraph()

    // 1. Set up a profitable triangle (The "Magic Loop")
    // USDT -> A: Buy A for $100
    g.UpdatePrice("A", "USDT", decimal.NewFromInt(99), decimal.NewFromInt(100))
    
    // A -> B: Buy 1 B for 0.5 A (So 1 B costs $50 effectively)
    g.UpdatePrice("B", "A", decimal.NewFromFloat(0.49), decimal.NewFromFloat(0.5))

    // B -> USDT: Sell 1 B for $200 (HUGE PROFIT)
    g.UpdatePrice("B", "USDT", decimal.NewFromInt(200), decimal.NewFromInt(201))

    // 2. Run Algo
    path, _ := g.FindArbitrage("USDT")
    
    // 3. Assert
    if path == nil {
        t.Fatal("Expected arbitrage path, found none")
    }

    profit, isProfitable := g.VerifyProfit(path)
    if !isProfitable {
        t.Fatalf("Expected profit, got %v", profit)
    }

    t.Logf("✅ Success! Found path: %v with return: %s", path, profit)
}
