package models

type Trade struct {
	ID        string   `json:"id"`
	Path      []string `json:"path"`
	ProfitUSD string   `json:"profit_usd"`
	Balance   string   `json:"balance"`
	Cost      string   `json:"cost"`
	Timestamp int64    `json:"timestamp"`
}
