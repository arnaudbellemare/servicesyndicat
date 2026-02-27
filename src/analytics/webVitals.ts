import { onCLS, onFCP, onLCP, onTTFB, onINP, type Metric } from "web-vitals";
import { trackEvent } from "./tinybird";

function sendWebVital(metric: Metric): void {
  void trackEvent({
    event: "web_vital",
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    navigation_type: metric.navigationType
  });
}

export function startWebVitalsTracking(): void {
  onCLS(sendWebVital);
  onFCP(sendWebVital);
  onLCP(sendWebVital);
  onTTFB(sendWebVital);
  onINP(sendWebVital);
}
