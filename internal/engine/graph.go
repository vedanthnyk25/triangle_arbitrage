package engine

import (
	"math"
	"sync"

	"github.com/shopspring/decimal"
)

// Graph represents a price graph for triangle arbitrage
// nodes-> currencies
// edges-> exchange rates between currencies
type Graph struct {
	mu        sync.RWMutex
	Prices    map[string]map[string]decimal.Decimal
	Weights   map[string]map[string]float64
	Nodes     []string
	nodeIndex map[string]bool // Helper to check if a node is already in the slice
}

const FeeMultiplier = 0.999 // Assuming a 0.1% fee per trade
var logFee = math.Log(0.999)

func NewGraph() *Graph {
	return &Graph{
		Prices:    make(map[string]map[string]decimal.Decimal),
		Weights:   make(map[string]map[string]float64),
		nodeIndex: make(map[string]bool),
	}
}

func (g *Graph) UpdatePrice(base, quote string, bid, ask decimal.Decimal) {
	g.mu.Lock()
	defer g.mu.Unlock()

	// Track unique nodes for the algorithm to iterate over
	for _, symbol := range []string{base, quote} {
		if !g.nodeIndex[symbol] {
			g.Nodes = append(g.Nodes, symbol)
			g.nodeIndex[symbol] = true
		}
	}

	if g.Prices[base] == nil {
		g.Prices[base] = make(map[string]decimal.Decimal)
	}
	if g.Prices[quote] == nil {
		g.Prices[quote] = make(map[string]decimal.Decimal)
	}
	if g.Weights[base] == nil {
		g.Weights[base] = make(map[string]float64)
	}
	if g.Weights[quote] == nil {
		g.Weights[quote] = make(map[string]float64)
	}

	g.Prices[base][quote] = bid
	g.Prices[quote][base] = decimal.NewFromInt(1).Div(ask)

	g.Weights[base][quote] = -math.Log(bid.InexactFloat64()) - logFee
	g.Weights[quote][base] = math.Log(ask.InexactFloat64()) - logFee
}

func (g *Graph) reconstructPath(endNode string, parent map[string]string) []string {
	path := []string{}
	curr := endNode

	// We go back N times to ensure we are inside the cycle.
	for i := 0; i < len(g.Nodes); i++ {
		curr = parent[curr]
	}

	startNode := curr
	path = append(path, startNode)
	next := parent[startNode]

	for next != startNode {
		path = append(path, next)
		next = parent[next]
	}
	path = append(path, startNode)

	for i, j := 0, len(path)-1; i < j; i, j = i+1, j-1 {
		path[i], path[j] = path[j], path[i]
	}
	return path
}

func (g *Graph) CalculatePath(path []string) decimal.Decimal {
	g.mu.RLock()
	defer g.mu.RUnlock()

	totalRate := decimal.NewFromInt(1)

	fee := decimal.NewFromFloat(0.999)

	for i := 0; i < len(path)-1; i++ {
		u := path[i]
		v := path[i+1]

		if prices, ok := g.Prices[u]; ok {
			if rate, exists := prices[v]; exists {
				totalRate = totalRate.Mul(rate).Mul(fee)
			} else {
				return decimal.Zero
			}
		} else {
			return decimal.Zero
		}
	}
	return totalRate
}
