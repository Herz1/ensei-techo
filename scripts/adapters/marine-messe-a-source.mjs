import {
  makeSourceRecord,
  refreshRecordContentHash,
} from "../event-ingest-lib.mjs";
import { marineMessePageUrl, parseMarineMessePage } from "../parsers/marine-messe-a.mjs";

export function createMarineMesseASourceAdapter(context) {
  const definition = {
    id: "marine-messe-a-official",
    name: "マリンメッセ福岡A館 公式イベント情報",
    type: "venue_official",
    role: "venue_schedule",
    parserIds: ["marine-messe-a-cms-json"],
    parserVersion: "2",
    url: "https://www.marinemesse.or.jp/messe/event",
    fetchedAt: context.generatedAt,
  };

  return {
    definition,
    async collect({ fetchJson, recordParserResult, getRawEvidence }) {
      const byEvent = new Map();

      const seen = new Set();
      for (let offset = 0; ; offset += 10) {
        const url = marineMessePageUrl(offset);
        try {
          const payload = await fetchJson(url, { evidenceRole: "structured_api" });
          const first = payload?.[0]?.document?.name;
          const parsed = first && seen.has(first)
            ? { ok: false, reason: "マリンメッセA館 CMS 分页重复", records: [] }
            : parseMarineMessePage(payload, context.months);
          if (first) seen.add(first);
          const raw = getRawEvidence(url);
          await recordParserResult({
            url,
            parserId: "marine-messe-a-cms-json",
            status: parsed.ok ? "success" : "parser_failed",
            error: parsed.ok ? undefined : parsed.reason,
            outputCount: parsed.records.length,
          });
          if (!parsed.ok) break;

          for (const event of parsed.records) {
            const sourceChain = [
              {
                role: "venue_schedule",
                sourceId: definition.id,
                url,
                fetchStatus: "success",
                contentHash: raw?.contentHash,
                contentType: raw?.contentType,
                httpStatus: raw?.httpStatus,
                fetchedAt: raw?.fetchedAt,
              },
            ];
            const record = makeSourceRecord(
              {
                ...definition,
                url,
                rawEvidence: raw,
              },
              {
                sourceEventId: `${event.date}|${event.startTime ?? "unknown"}|${event.title}`,
                sourceUrl: definition.url,
                title: event.title,
                lineupText: event.title,
                artistNames: event.artistNames,
                venueName: "マリンメッセ福岡A館",
                venueIdHint: "marine-messe-a",
                date: event.date,
                openTime: undefined,
                startTime: event.startTime,
                sourceChain,
                fieldAvailability: {
                  ticketTypes: "not_found_on_page",
                  prices: "not_found_on_page",
                  additionalFees: "not_found_on_page",
                  ticketPhases: "not_checked",
                  eligibility: "not_found_on_page",
                  purchaseUrls: "not_found_on_page",
                  openTime: "not_found_on_page",
                  startTime: event.startTime ? "published" : "not_found_on_page",
                },
                statusHint: "unknown",
              },
            );
            byEvent.set(record.sourceEventId, refreshRecordContentHash(record));
          }
          if (payload.length < 10) break;
        } catch (error) {
          await recordParserResult({
            url,
            parserId: "marine-messe-a-cms-json",
            status: "not_run",
            error,
            outputCount: 0,
          });
          break;
        }
      }

      return { records: [...byEvent.values()] };
    },
  };
}
