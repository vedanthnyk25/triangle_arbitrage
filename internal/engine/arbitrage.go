package engine

import "github.com/shopspring/decimal"

func (g *Graph) FindArbitrage(startNode string) ([]string, float64) {
	g.mu.RLock()
	defer g.mu.RUnlock()

	if len(g.Nodes) == 0 {
		return nil, 0
	}

	dist := make(map[string]float64)
	parent := make(map[string]string)

	for _, node := range g.Nodes {
		dist[node] = 1e9 // Infinity
	}
	dist[startNode] = 0

	// Relax edges |V|-1 times
	for i := 0; i < len(g.Nodes)-1; i++ {
		for u, edges := range g.Weights {
			for v, weight := range edges {
				if dist[u]+weight < dist[v] {
					dist[v] = dist[u] + weight
					parent[v] = u
				}
			}
		}
	}

	// Check for negative-weight cycles
	for u, edges := range g.Weights {
		for v, weight := range edges {
			if dist[u]+weight < dist[v] {
				// Negative cycle found; reconstruct path
				return g.reconstructPath(v, parent), dist[v]
			}
		}
	}
	return nil, 0
}

func (g *Graph) VerifyProfit(path []string) (decimal.Decimal, bool) {
	g.mu.RLock()
	defer g.mu.RUnlock()

	total:= decimal.NewFromInt(1)
	fee:= decimal.NewFromFloat(0.999) // Assuming 0.1% fee per trade

	for i := 0; i < len(path)-1; i++ {
		from := path[i]
		to := path[(i+1)%len(path)]

		price, exists := g.Prices[from][to]
		if !exists {
			return decimal.Zero, false
		}
		total = total.Mul(price).Mul(fee)
	}

	return total, total.GreaterThan(decimal.NewFromFloat(0.999))
}
