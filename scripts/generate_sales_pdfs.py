# -*- coding: utf-8 -*-
"""Generate CEO weekly report PDF and one-page executive dashboard."""

from __future__ import annotations

import json
import os
from datetime import datetime
from io import BytesIO
from pathlib import Path

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.backends.backend_agg import FigureCanvasAgg
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "sales_analysis.json"
OUT_DIR = ROOT / "output"
FONT_PATH = Path(r"C:\Windows\Fonts\msyh.ttc")
FONT_BOLD_PATH = Path(r"C:\Windows\Fonts\msyhbd.ttc")

# Brand palette (tech exec style)
C_PRIMARY = colors.HexColor("#1a73e8")
C_DARK = colors.HexColor("#202124")
C_MUTED = colors.HexColor("#5f6368")
C_GREEN = colors.HexColor("#34a853")
C_YELLOW = colors.HexColor("#fbbc04")
C_RED = colors.HexColor("#ea4335")
C_BG = colors.HexColor("#f8f9fa")


def register_fonts() -> tuple[str, str]:
    pdfmetrics.registerFont(TTFont("YaHei", str(FONT_PATH)))
    if FONT_BOLD_PATH.exists():
        pdfmetrics.registerFont(TTFont("YaHei-Bold", str(FONT_BOLD_PATH)))
        return "YaHei", "YaHei-Bold"
    return "YaHei", "YaHei"


def setup_matplotlib(font_name: str = "Microsoft YaHei") -> None:
    plt.rcParams["font.sans-serif"] = [font_name, "SimHei", "DejaVu Sans"]
    plt.rcParams["axes.unicode_minus"] = False


def fig_to_image(fig, width_cm: float, height_cm: float) -> Image:
    buf = BytesIO()
    fig.savefig(buf, format="png", dpi=180, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    buf.seek(0)
    return Image(buf, width=width_cm * cm, height=height_cm * cm)


def rag_status(metric: str, value: float | str) -> tuple[str, colors.Color]:
    """Return (label, color) for RAG."""
    rules = {
        "revenue_wow": lambda v: ("绿", C_GREEN) if v >= 5 else (("黄", C_YELLOW) if v >= 0 else ("红", C_RED)),
        "yoy": lambda v: ("绿", C_GREEN) if v >= 15 else (("黄", C_YELLOW) if v >= 8 else ("红", C_RED)),
        "clients": lambda v: ("绿", C_GREEN) if v >= 0 else ("红", C_RED),
        "churn": lambda v: ("绿", C_GREEN) if v <= 6 else (("黄", C_YELLOW) if v <= 8 else ("红", C_RED)),
        "arpu": lambda v: ("绿", C_GREEN) if v >= 10 else (("黄", C_YELLOW) if v >= 5 else ("红", C_RED)),
        "collection": lambda v: ("绿", C_GREEN) if v >= 92 else (("黄", C_YELLOW) if v >= 88 else ("红", C_RED)),
        "dept_growth": lambda v: ("绿", C_GREEN) if v >= 3 else (("黄", C_YELLOW) if v >= 0 else ("红", C_RED)),
        "risk_ratio": lambda v: ("绿", C_GREEN) if v < 25 else (("黄", C_YELLOW) if v < 35 else ("红", C_RED)),
    }
    if metric in rules:
        return rules[metric](float(value))
    return "黄", C_YELLOW


def draw_traffic_lights(ax, items: list[tuple[str, str, colors.Color]]) -> None:
    ax.set_xlim(0, 10)
    ax.set_ylim(0, len(items) + 0.5)
    ax.axis("off")
    color_map = {"绿": "#34a853", "黄": "#fbbc04", "红": "#ea4335"}
    for i, (label, status, _) in enumerate(items):
        y = len(items) - i - 0.5
        circle_color = color_map.get(status, "#9aa0a6")
        ax.add_patch(plt.Circle((0.6, y), 0.28, color=circle_color, ec="white", lw=1.2, zorder=3))
        ax.text(1.2, y, label, va="center", ha="left", fontsize=9.5, color="#202124")
        ax.text(9.5, y, status, va="center", ha="right", fontsize=9, color=circle_color, fontweight="bold")


def build_ranking_chart(ranking: list[dict]) -> plt.Figure:
    top10 = ranking[:10]
    names = [f"{r['name']} ({r['dept'][:2]})" for r in reversed(top10)]
    values = [r["revenue_wk"] for r in reversed(top10)]
    growths = [float(str(r["growth"]).rstrip("%")) for r in reversed(top10)]
    bar_colors = ["#34a853" if g >= 0 else "#ea4335" for g in growths]

    fig, ax = plt.subplots(figsize=(7.2, 4.2))
    bars = ax.barh(names, values, color=bar_colors, height=0.62, edgecolor="none")
    ax.set_xlabel("本周流水（万元）", fontsize=9, color="#5f6368")
    ax.set_title("销售排名 Top 10", fontsize=11, fontweight="bold", loc="left", color="#202124", pad=10)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.tick_params(axis="y", labelsize=8.5)
    ax.tick_params(axis="x", labelsize=8)
    ax.set_xlim(0, max(values) * 1.18)

    for bar, val, g in zip(bars, values, growths):
        ax.text(
            val + 4,
            bar.get_y() + bar.get_height() / 2,
            f"{val}万  ({g:+.1f}%)",
            va="center",
            ha="left",
            fontsize=7.5,
            color="#5f6368",
        )

    legend_patches = [
        mpatches.Patch(color="#34a853", label="环比正增长"),
        mpatches.Patch(color="#ea4335", label="环比负增长"),
    ]
    ax.legend(handles=legend_patches, loc="lower right", fontsize=7, frameon=False)
    fig.tight_layout()
    return fig


def build_dept_chart(dept_agg: list[dict]) -> plt.Figure:
    depts = [d["dept"].replace("事业部", "") for d in dept_agg]
    wk = [d["revenue_wk"] for d in dept_agg]
    growth = [d["growth"] for d in dept_agg]
    bar_colors = ["#34a853" if g >= 0 else "#ea4335" for g in growth]

    fig, ax = plt.subplots(figsize=(4.8, 3.2))
    x = range(len(depts))
    bars = ax.bar(x, wk, color=bar_colors, width=0.55, edgecolor="none")
    ax.set_xticks(x)
    ax.set_xticklabels(depts, fontsize=8.5)
    ax.set_ylabel("流水（万元）", fontsize=8, color="#5f6368")
    ax.set_title("事业部流水", fontsize=10, fontweight="bold", loc="left", color="#202124")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    for bar, g in zip(bars, growth):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + 30,
            f"{g:+.1f}%",
            ha="center",
            va="bottom",
            fontsize=8,
            color="#5f6368",
        )
    fig.tight_layout()
    return fig


def build_industry_chart(industry_rev: dict) -> plt.Figure:
    labels = list(industry_rev.keys())
    vals = list(industry_rev.values())
    fig, ax = plt.subplots(figsize=(4.8, 3.2))
    ax.pie(
        vals,
        labels=labels,
        autopct="%1.0f%%",
        startangle=90,
        textprops={"fontsize": 7},
        colors=plt.cm.Blues([0.35 + 0.08 * i for i in range(len(labels))]),
    )
    ax.set_title("行业投放结构", fontsize=10, fontweight="bold", loc="center", color="#202124")
    fig.tight_layout()
    return fig


def build_dashboard_pdf(data: dict, out_path: Path, font: str, font_bold: str) -> None:
    company = data["company"]
    rev_this = company["总流水(万元)"]["this"]
    rev_last = company["总流水(万元)"]["last"]
    rev_wow = round((rev_this - rev_last) / rev_last * 100, 1)
    yoy = float(str(company["总流水(万元)"]["yoy"]).rstrip("%"))
    coll = float(str(company["团队回款率"]["this"]).rstrip("%"))
    churn = company["流失客户数"]["this"]
    risk_ratio = data["risk_high_count"] / company["总客户数"]["this"] * 100

    rag_items = [
        ("投放流水环比", *rag_status("revenue_wow", rev_wow)),
        ("流水同比增速", *rag_status("yoy", yoy)),
        ("客户净增", *rag_status("clients", company["总客户数"]["this"] - company["总客户数"]["last"])),
        ("流失客户数", *rag_status("churn", churn)),
        ("团队回款率", *rag_status("collection", coll)),
        ("高风险客户占比", *rag_status("risk_ratio", risk_ratio)),
    ]

    fig_rag = plt.figure(figsize=(3.6, 3.8))
    ax_rag = fig_rag.add_subplot(111)
    draw_traffic_lights(ax_rag, [(a, b, c) for a, b, c in rag_items])
    fig_rank = build_ranking_chart(data["full_ranking"])
    fig_dept = build_dept_chart(data["dept_agg"])
    fig_ind = build_industry_chart(data["industry_rev_top"])

    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=landscape(A4),
        leftMargin=12 * mm,
        rightMargin=12 * mm,
        topMargin=10 * mm,
        bottomMargin=10 * mm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "Title",
        parent=styles["Heading1"],
        fontName=font_bold,
        fontSize=16,
        textColor=C_DARK,
        spaceAfter=2,
    )
    sub_style = ParagraphStyle(
        "Sub",
        parent=styles["Normal"],
        fontName=font,
        fontSize=9,
        textColor=C_MUTED,
        spaceAfter=6,
    )
    kpi_style = ParagraphStyle(
        "KPI",
        parent=styles["Normal"],
        fontName=font,
        fontSize=8.5,
        leading=11,
        textColor=C_DARK,
    )

    period = "2026年5月12日 — 5月18日（W20）"
    story = [
        Paragraph("销售经营 · 高管一页纸 Dashboard", title_style),
        Paragraph(f"统计周期：{period}  |  机密 · 管理层", sub_style),
    ]

    kpi_data = [
        ["指标", "本周", "对比", "灯"],
        ["投放流水", f"{rev_this:,}万", f"环比+{rev_wow}% / 同比+{yoy}%", rag_items[0][1]],
        ["在服客户", f"{company['总客户数']['this']}家", f"+{company['总客户数']['this']-company['总客户数']['last']}家", rag_items[2][1]],
        ["新增签约", f"{company['新增客户数']['this']}家", f"同比{company['新增客户数']['yoy']}", "绿"],
        ["流失客户", f"{churn}家", f"同比{company['流失客户数']['yoy']}", rag_items[3][1]],
        ["客单价", f"{company['平均客单价(万元)']['this']}万", f"同比{company['平均客单价(万元)']['yoy']}", "绿"],
        ["回款率", f"{coll}%", f"+3ppt", rag_items[4][1]],
        ["高风险客户", f"{data['risk_high_count']}家", f"占比{risk_ratio:.0f}%", rag_items[5][1]],
    ]
    light_colors = {"绿": C_GREEN, "黄": C_YELLOW, "红": C_RED}
    t_kpi = Table(kpi_data, colWidths=[3.2 * cm, 3.5 * cm, 5.5 * cm, 1.2 * cm])
    t_style = [
        ("FONT", (0, 0), (-1, -1), font, 8),
        ("FONT", (0, 0), (-1, 0), font_bold, 8),
        ("BACKGROUND", (0, 0), (-1, 0), C_PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#dadce0")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, C_BG]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]
    for i in range(1, len(kpi_data)):
        status = kpi_data[i][3]
        t_style.append(("TEXTCOLOR", (3, i), (3, i), light_colors.get(status, C_MUTED)))
        t_style.append(("FONT", (3, i), (3, i), font_bold, 9))
    t_kpi.setStyle(TableStyle(t_style))

    img_rag = fig_to_image(fig_rag, 7.5, 6.5)
    img_rank = fig_to_image(fig_rank, 13.5, 7.8)
    img_dept = fig_to_image(fig_dept, 7.5, 5.2)
    img_ind = fig_to_image(fig_ind, 7.5, 5.2)

    layout = Table(
        [[t_kpi, img_rag], [img_rank, Table([[img_dept], [img_ind]])]],
        colWidths=[13.5 * cm, 14.5 * cm],
    )
    layout.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    story.append(layout)
    story.append(Spacer(1, 4))
    story.append(
        Paragraph(
            "<b>下周焦点：</b>P0 8家红标客户联合拜访 · KA止跌复盘 · 回款率≥92% · 周流水目标6,500万+",
            kpi_style,
        )
    )
    doc.build(story)


def build_report_pdf(data: dict, out_path: Path, font: str, font_bold: str) -> None:
    company = data["company"]
    rev_this = company["总流水(万元)"]["this"]
    rev_last = company["总流水(万元)"]["last"]
    rev_wow = round((rev_this - rev_last) / rev_last * 100, 1)

    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=1.8 * cm,
        bottomMargin=1.8 * cm,
    )
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("H1", parent=styles["Heading1"], fontName=font_bold, fontSize=14, textColor=C_DARK, spaceAfter=8)
    h2 = ParagraphStyle("H2", parent=styles["Heading2"], fontName=font_bold, fontSize=11, textColor=C_PRIMARY, spaceBefore=10, spaceAfter=6)
    body = ParagraphStyle("Body", parent=styles["Normal"], fontName=font, fontSize=9.5, leading=14, textColor=C_DARK)
    bullet = ParagraphStyle("Bullet", parent=body, leftIndent=14, bulletIndent=0, spaceAfter=3)

    def tbl(headers: list[str], rows: list[list], col_widths=None) -> Table:
        data_rows = [headers] + rows
        t = Table(data_rows, colWidths=col_widths)
        t.setStyle(
            TableStyle(
                [
                    ("FONT", (0, 0), (-1, -1), font, 8.5),
                    ("FONT", (0, 0), (-1, 0), font_bold, 8.5),
                    ("BACKGROUND", (0, 0), (-1, 0), C_PRIMARY),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#dadce0")),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, C_BG]),
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        return t

    story = [
        Paragraph("销售周报（CEO版）", h1),
        Paragraph("统计周期：2026年5月12日—5月18日（W20）", body),
        Spacer(1, 6),
        Paragraph("一、本周经营概览", h2),
        tbl(
            ["核心指标", "本周", "上周/对比", "结论"],
            [
                ["投放流水", f"{rev_this:,}万", f"环比+{rev_wow}%", "达标"],
                ["在服客户", f"{company['总客户数']['this']}家", "+8家", "稳增"],
                ["新增签约", f"{company['新增客户数']['this']}家", "同比+22%", "提速"],
                ["流失客户", f"{company['流失客户数']['this']}家", "同比-25%", "改善"],
                ["客单价", f"{company['平均客单价(万元)']['this']}万", "同比+9%", "KA拉动"],
                ["回款率", company["团队回款率"]["this"], "+3ppt", "改善"],
            ],
            [4 * cm, 3 * cm, 4 * cm, 3 * cm],
        ),
        Spacer(1, 8),
        Paragraph("<b>增长主因：</b>效果广告+4%放量；3C/游戏行业贡献约43%周流水；新增18家客户；客单价提升。", body),
        Paragraph("<b>承压主因：</b>KA事业部-3.5%；待续约/预算下降客户占比高；回款延迟客户191家。", body),
        Paragraph("二、销售团队分析", h2),
        tbl(
            ["事业部", "本周(万)", "环比", "人数"],
            [[d["dept"], d["revenue_wk"], f"{d['growth']:+.1f}%", d["headcount"]] for d in data["dept_agg"]],
            [4.5 * cm, 3 * cm, 2.5 * cm, 2 * cm],
        ),
        Spacer(1, 8),
        Paragraph("销售排名 Top 10", body),
        tbl(
            ["排名", "姓名", "事业部", "流水(万)", "环比", "回款率"],
            [
                [
                    i + 1,
                    r["name"],
                    r["dept"],
                    r["revenue_wk"],
                    r["growth"],
                    r["collection_rate"],
                ]
                for i, r in enumerate(data["full_ranking"][:10])
            ],
            [1.2 * cm, 2 * cm, 4 * cm, 2.5 * cm, 2 * cm, 2 * cm],
        ),
        Spacer(1, 8),
        Paragraph(
            f"环比增速Top3：{', '.join(f'{r['name']}({r['growth']})' for r in sorted(data['full_ranking'], key=lambda x: float(x['growth'].rstrip('%')), reverse=True)[:3])}",
            body,
        ),
        Paragraph("三、重点客户进展", h2),
        Paragraph("本周亮点：3C数码/游戏大单连续落地（周投放56-60万级）；教育新客户开始贡献可见流水。", body),
        Paragraph("四、风险与问题", h2),
        tbl(
            ["客户", "负责人", "年框(万)", "状态", "回款"],
            [
                [r["client"][:12], r["owner"], r["annual_budget"], r["status"], r["payment"]]
                for r in data["risk_high_top15"][:8]
            ],
            [4.5 * cm, 2 * cm, 2.5 * cm, 3 * cm, 2.5 * cm],
        ),
        Spacer(1, 6),
        Paragraph(
            f"高风险客户{data['risk_high_count']}家（占35%）；回款异常{data['delayed_payment_count']}家；待续约61家。",
            body,
        ),
        Paragraph("五、下周计划", h2),
        tbl(
            ["优先级", "行动项", "完成时点"],
            [
                ["P0", "8家红标客户CEO/VP联合拜访", "5/23前"],
                ["P0", "KA事业部专项攻坚（杨凯/林杰/韩松复盘）", "5/24"],
                ["P1", "待续约A类15家本周出方案", "5/23"],
                ["P2", "回款专项TOP30+回款率≥92%", "5/25"],
            ],
            [1.5 * cm, 10 * cm, 3 * cm],
        ),
        Spacer(1, 8),
        Paragraph(
            "<b>下周OKR：</b>周流水≥6,500万 · 高风险客户净减≥10家 · 回款率≥92% · KA环比转正",
            body,
        ),
    ]
    doc.build(story)


def main() -> None:
    setup_matplotlib()
    font, font_bold = register_fonts()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(DATA_PATH, encoding="utf-8") as f:
        data = json.load(f)

    ts = datetime.now().strftime("%Y%m%d")
    report_pdf = OUT_DIR / f"销售周报_CEO版_W20_{ts}.pdf"
    dash_pdf = OUT_DIR / f"高管Dashboard_一页纸_W20_{ts}.pdf"

    build_report_pdf(data, report_pdf, font, font_bold)
    build_dashboard_pdf(data, dash_pdf, font, font_bold)

    downloads = Path(os.environ.get("USERPROFILE", "")) / "Downloads"
    for src in (report_pdf, dash_pdf):
        dest = downloads / src.name
        dest.write_bytes(src.read_bytes())
        print(f"OK: {src}")
        print(f"    -> {dest}")


if __name__ == "__main__":
    main()
