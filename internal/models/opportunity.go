package models

type Opportunity struct {
	Path      []string `json:"path"`
	ProfitPct string   `json:"profit_pct"`
	Timestamp int64    `json:"timestamp"`
}


