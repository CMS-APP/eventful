GA4_EARLIEST_DATE = "2015-08-14"


def get_reports(start_date: str, end_date: str, events: list[str]):
    return {
        "dateRanges": [{"startDate": start_date, "endDate": end_date}],
        "dimensions": [{"name": "eventName"}],
        "metrics": [{"name": "eventCount"}, {"name": "totalUsers"}],
        "dimensionFilter": {
            "filter": {
                "fieldName": "eventName",
                "inListFilter": {"values": events},
            }
        },
        "orderBys": [{"metric": {"metricName": "eventCount"}, "desc": True}],
    }
