package ws

import (
	"context"
	"encoding/json"
	"log"
	"net/url"

	"trib/internal/models"

	"github.com/gorilla/websocket"
)

type CombinedResponse struct {
	Stream string               `json:"stream"`
	Data   models.BinanceTicker `json:"data"`
}

// Start connects to Binance and streams ticker data to the 'out' channel
func Start(ctx context.Context, symbols []string, out chan<- models.BinanceTicker) {

	var streams string
	for i, s := range symbols {
		streams += s + "@bookTicker"
		if i < len(symbols)-1 {
			streams += "/"
		}
	}

	u := url.URL{
		Scheme:   "wss",
		Host:     "stream.binance.com:9443",
		Path:     "/stream",
		RawQuery: "streams=" + streams,
	}

	log.Printf("connecting to %s", u.String())

	c, _, err := websocket.DefaultDialer.Dial(u.String(), nil)
	if err != nil {
		log.Printf("Dial error: %s", err)
		return
	}
	defer c.Close()

	// This goroutine listens for the "Stop" signal from main.go
	go func() {
		<-ctx.Done() // Blocks until Ctrl+C is hit in main.go
		log.Println("WebSocket client stopping...")
		c.WriteMessage(websocket.CloseMessage, websocket.FormatCloseMessage(websocket.CloseNormalClosure, ""))
	}()

	for {
		_, message, err := c.ReadMessage()
		if err != nil {
			log.Println("Read error:", err)
			return
		}

		// 1. Unmarshal into the Wrapper struct
		var resp CombinedResponse
		if err := json.Unmarshal(message, &resp); err != nil {
			log.Printf("JSON Unmarshal error: %v", err)
			continue
		}

		//log.Printf("Received ticker for %s: %+v", resp.Data.Symbol, resp.Data)
		// 2. Send the inner 'Data' (which is the actual ticker) to the channel
		select {
		case out <- resp.Data:
		case <-ctx.Done():
			return
		default:
		}
	}
}
