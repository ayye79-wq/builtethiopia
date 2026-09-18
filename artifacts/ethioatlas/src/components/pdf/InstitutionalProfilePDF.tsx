import { Document, Page, Text, View, StyleSheet, Image, Link } from "@react-pdf/renderer";

const NAVY   = "#0f172a";
const NAVY2  = "#1e293b";
const ORANGE = "#d97706";
const SLATE  = "#334155";
const SLATE2 = "#64748b";
const SLATE3 = "#94a3b8";
const WHITE  = "#ffffff";
const BGSOFT = "#f8fafc";
// Addis Ababa CBD skyline — Wikimedia Commons, CC BY-SA (jeanotr / Flickr)
const COVER_IMG = `${window.location.origin}/images/addis-aerial.jpg`;
const TOTAL_PAGES = 9;

const s = StyleSheet.create({
  /* ── Shared ──────────────────────────────────────────────────────── */
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: SLATE,
    backgroundColor: WHITE,
    paddingTop: 42,
    paddingBottom: 60,
    paddingHorizontal: 45,
  },

  /* ── Cover ───────────────────────────────────────────────────────── */
  coverPage: {
    backgroundColor: NAVY,
    padding: 0,
    fontFamily: "Helvetica",
  },
  coverHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "32pt 45pt 24pt",
  },
  coverLogo: {
    fontFamily: "Times-Bold",
    fontSize: 22,
    color: WHITE,
    letterSpacing: 0.5,
  },
  coverTagline: {
    fontSize: 8,
    color: SLATE3,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  coverAccent: {
    width: 50,
    height: 3,
    backgroundColor: ORANGE,
    marginTop: 12,
  },
  coverImg: {
    width: "100%",
    height: 230,
    objectFit: "cover",
  },
  coverImgOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: NAVY2,
    opacity: 0.5,
  },
  coverBody: {
    padding: "28pt 45pt 22pt",
  },
  coverLabel: {
    fontSize: 8.5,
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 3,
    marginBottom: 12,
  },
  coverTitle: {
    fontFamily: "Times-Bold",
    fontSize: 30,
    color: WHITE,
    lineHeight: 1.25,
    marginBottom: 14,
  },
  coverDivider: {
    height: 2.5,
    width: 60,
    backgroundColor: ORANGE,
    marginBottom: 18,
  },
  coverSub: {
    fontSize: 11,
    color: "#cbd5e1",
    lineHeight: 1.65,
    marginBottom: 22,
  },
  coverMetaRow: {
    flexDirection: "row",
    marginBottom: 26,
  },
  coverMetaBlock: {
    marginRight: 28,
  },
  coverMetaLabel: {
    fontSize: 7.5,
    color: SLATE3,
    letterSpacing: 1,
    marginBottom: 2,
  },
  coverMetaValue: {
    fontSize: 9,
    color: WHITE,
    fontFamily: "Helvetica-Bold",
  },
  coverPrepBox: {
    borderLeftColor: ORANGE,
    borderLeftWidth: 3,
    paddingLeft: 14,
    paddingTop: 4,
    paddingBottom: 4,
    marginBottom: 28,
  },
  coverPrepLabel: {
    fontSize: 7.5,
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  coverPrepText: {
    fontSize: 9.5,
    color: "#94a3b8",
    lineHeight: 1.6,
  },
  coverFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: ORANGE,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10pt 45pt",
  },
  coverFooterText: {
    color: WHITE,
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  coverFooterRight: {
    color: WHITE,
    fontSize: 9,
    fontFamily: "Helvetica-Oblique",
    opacity: 0.9,
  },

  /* ── Page Header / Footer ─────────────────────────────────────────── */
  pageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    marginBottom: 22,
    borderBottomColor: "#e2e8f0",
    borderBottomWidth: 1,
  },
  pageHeaderLogo: {
    fontFamily: "Times-Bold",
    fontSize: 11,
    color: NAVY,
    letterSpacing: 0.3,
  },
  pageHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  pageHeaderDot: {
    width: 5,
    height: 5,
    backgroundColor: ORANGE,
    borderRadius: 3,
    marginRight: 6,
  },
  pageHeaderNum: {
    fontSize: 8,
    color: SLATE3,
  },
  pageFooter: {
    position: "absolute",
    bottom: 28,
    left: 45,
    right: 45,
    borderTopColor: "#e2e8f0",
    borderTopWidth: 0.5,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pageFooterLeft: {
    fontSize: 7.5,
    color: SLATE3,
    fontFamily: "Helvetica-Oblique",
  },
  pageFooterRight: {
    fontSize: 7.5,
    color: ORANGE,
  },

  /* ── Section typography ───────────────────────────────────────────── */
  sectionLabel: {
    fontSize: 8,
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 2.5,
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: "Times-Bold",
    fontSize: 21,
    color: NAVY,
    marginBottom: 10,
    lineHeight: 1.2,
  },
  sectionDivider: {
    width: 48,
    height: 2,
    backgroundColor: ORANGE,
    marginBottom: 18,
  },
  body: {
    fontSize: 10.5,
    color: SLATE,
    lineHeight: 1.72,
    marginBottom: 10,
  },
  subHeading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: NAVY,
    marginTop: 14,
    marginBottom: 5,
  },

  /* ── Bullets ──────────────────────────────────────────────────────── */
  bulletRow: {
    flexDirection: "row",
    marginBottom: 6,
    paddingLeft: 2,
  },
  bulletDot: {
    width: 5,
    height: 5,
    backgroundColor: ORANGE,
    borderRadius: 3,
    marginTop: 5.5,
    marginRight: 10,
    flexShrink: 0,
  },
  bulletText: {
    fontSize: 10.5,
    color: SLATE,
    lineHeight: 1.65,
    flex: 1,
  },

  /* ── Two-column ───────────────────────────────────────────────────── */
  row: {
    flexDirection: "row",
  },
  col: {
    flex: 1,
    paddingRight: 16,
  },
  colLast: {
    flex: 1,
  },

  /* ── "Why" page highlight box ────────────────────────────────────── */
  whyBox: {
    backgroundColor: BGSOFT,
    borderLeftColor: ORANGE,
    borderLeftWidth: 3,
    padding: "16pt 20pt",
    marginBottom: 20,
  },
  whyBoxTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: NAVY,
    marginBottom: 6,
  },
  whyBoxText: {
    fontSize: 10.5,
    color: SLATE,
    lineHeight: 1.72,
  },
  whyStatement: {
    backgroundColor: NAVY,
    padding: "16pt 20pt",
    marginTop: 20,
  },
  whyStatementText: {
    fontFamily: "Times-Italic",
    fontSize: 12,
    color: WHITE,
    lineHeight: 1.7,
  },
  whyStatementAccent: {
    width: 36,
    height: 2,
    backgroundColor: ORANGE,
    marginTop: 12,
  },

  /* ── Screenshots page ─────────────────────────────────────────────── */
  screenshotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  screenshotCell: {
    width: "48%",
    marginBottom: 12,
  },
  screenshotImg: {
    width: "100%",
    height: 140,
    objectFit: "cover",
    borderRadius: 4,
    border: "1pt solid #e2e8f0",
  },
  screenshotLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 2,
  },
  screenshotDot: {
    width: 4,
    height: 4,
    backgroundColor: ORANGE,
    borderRadius: 2,
    marginRight: 6,
  },
  screenshotTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9.5,
    color: NAVY,
  },
  screenshotCaption: {
    fontSize: 8.5,
    color: SLATE2,
    lineHeight: 1.5,
    paddingLeft: 10,
  },

  /* ── Principle cards ──────────────────────────────────────────────── */
  principleCard: {
    borderLeftColor: ORANGE,
    borderLeftWidth: 3,
    paddingLeft: 14,
    marginBottom: 14,
  },
  principleTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: NAVY,
    marginBottom: 4,
  },
  principleBody: {
    fontSize: 10,
    color: SLATE2,
    lineHeight: 1.65,
  },

  /* ── Leader cards ─────────────────────────────────────────────────── */
  leaderCard: {
    backgroundColor: BGSOFT,
    padding: "16pt 18pt",
    marginBottom: 16,
    borderLeftColor: ORANGE,
    borderLeftWidth: 3,
  },
  leaderInitials: {
    width: 40,
    height: 40,
    backgroundColor: NAVY,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  leaderInitialsText: {
    color: WHITE,
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
  },
  leaderName: {
    fontFamily: "Times-Bold",
    fontSize: 15,
    color: NAVY,
    marginBottom: 2,
  },
  leaderTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    color: ORANGE,
    marginBottom: 2,
  },
  leaderSpec: {
    fontSize: 9,
    color: SLATE2,
    fontFamily: "Helvetica-Oblique",
    marginBottom: 10,
  },
  leaderBio: {
    fontSize: 10,
    color: SLATE,
    lineHeight: 1.65,
    marginBottom: 5,
  },

  /* ── Contact ──────────────────────────────────────────────────────── */
  contactGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  contactItem: {
    width: "50%",
    marginBottom: 16,
    paddingRight: 14,
  },
  contactLabel: {
    fontSize: 7.5,
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 10.5,
    color: NAVY,
    fontFamily: "Helvetica-Bold",
  },
  contactSub: {
    fontSize: 9,
    color: SLATE2,
    marginTop: 2,
  },

  /* ── Invitation box ───────────────────────────────────────────────── */
  inviteBox: {
    backgroundColor: NAVY,
    padding: "18pt 22pt",
    marginTop: 22,
  },
  inviteTitle: {
    fontFamily: "Times-Bold",
    fontSize: 13,
    color: WHITE,
    marginBottom: 10,
  },
  inviteBody: {
    fontSize: 10.5,
    color: "#cbd5e1",
    lineHeight: 1.7,
    fontFamily: "Times-Roman",
    marginBottom: 10,
  },
  inviteMission: {
    fontSize: 10.5,
    color: WHITE,
    lineHeight: 1.7,
    fontFamily: "Times-BoldItalic",
    marginBottom: 14,
  },
  inviteClosing: {
    flexDirection: "row",
    alignItems: "center",
  },
  inviteAccent: {
    width: 24,
    height: 2,
    backgroundColor: ORANGE,
    marginRight: 10,
  },
  inviteClosingText: {
    fontSize: 9,
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
  },
});

/* ── Shared sub-components ─────────────────────────────────────────── */
function PageHeader({ pageNum }: { pageNum: number }) {
  return (
    <View style={s.pageHeader} fixed>
      <Text style={s.pageHeaderLogo}>BuiltEthiopia</Text>
      <View style={s.pageHeaderRight}>
        <View style={s.pageHeaderDot} />
        <Text style={s.pageHeaderNum}>Page {pageNum} of {TOTAL_PAGES}</Text>
      </View>
    </View>
  );
}

function PageFooter() {
  return (
    <View style={s.pageFooter} fixed>
      <Text style={s.pageFooterLeft}>Documenting Ethiopia's Development · Institutional Profile v1.0</Text>
      <Text style={s.pageFooterRight}>builtethiopia.com</Text>
    </View>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={s.bulletRow}>
      <View style={s.bulletDot} />
      <Text style={s.bulletText}>{text}</Text>
    </View>
  );
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <View style={s.principleCard}>
      <Text style={s.principleTitle}>{title}</Text>
      <Text style={s.principleBody}>{body}</Text>
    </View>
  );
}

function ScreenshotCell({ src, title, caption }: { src: string; title: string; caption: string }) {
  return (
    <View style={s.screenshotCell}>
      <Image style={s.screenshotImg} src={src} />
      <View style={s.screenshotLabelRow}>
        <View style={s.screenshotDot} />
        <Text style={s.screenshotTitle}>{title}</Text>
      </View>
      <Text style={s.screenshotCaption}>{caption}</Text>
    </View>
  );
}

/* ── Main Document ─────────────────────────────────────────────────── */
export function InstitutionalProfileDocument({ baseUrl }: { baseUrl: string }) {
  const screenshots = {
    dashboard: `${baseUrl}/screenshots/dashboard.jpg`,
    projects:  `${baseUrl}/screenshots/projects.jpg`,
    map:       `${baseUrl}/screenshots/map.jpg`,
    detail:    `${baseUrl}/screenshots/project-detail.jpg`,
  };

  return (
    <Document
      title="BuiltEthiopia Institutional Profile"
      author="BuiltEthiopia"
      subject="Institutional Profile — Documenting Ethiopia's Development"
      creator="BuiltEthiopia"
      keywords="Ethiopia, development, infrastructure, investment, digital atlas"
    >
      {/* ── Page 1: Cover ─────────────────────────────────────────── */}
      <Page size="A4" style={s.coverPage}>
        <View style={s.coverHeader}>
          <View>
            <Text style={s.coverLogo}>BuiltEthiopia</Text>
            <Text style={s.coverTagline}>Ethiopia's Digital Atlas of Development &amp; Heritage</Text>
          </View>
          <View style={s.coverAccent} />
        </View>

        <View style={{ position: "relative" }}>
          <Image style={s.coverImg} src={COVER_IMG} />
          <View style={s.coverImgOverlay} />
        </View>

        <View style={s.coverBody}>
          <Text style={s.coverLabel}>INSTITUTIONAL PROFILE</Text>
          <Text style={s.coverTitle}>Documenting{"\n"}Ethiopia's Development.</Text>
          <View style={s.coverDivider} />
          <Text style={s.coverSub}>
            An independent digital platform dedicated to organizing Ethiopia's infrastructure,
            investment, urban transformation, heritage, and national progress into one
            trusted, searchable public record.
          </Text>

          <View style={s.coverMetaRow}>
            <View style={s.coverMetaBlock}>
              <Text style={s.coverMetaLabel}>DOCUMENT VERSION</Text>
              <Text style={s.coverMetaValue}>1.0</Text>
            </View>
            <View style={s.coverMetaBlock}>
              <Text style={s.coverMetaLabel}>PUBLISHED</Text>
              <Text style={s.coverMetaValue}>June 2026</Text>
            </View>
            <View style={s.coverMetaBlock}>
              <Text style={s.coverMetaLabel}>WEBSITE</Text>
              <Text style={s.coverMetaValue}>builtethiopia.com</Text>
            </View>
          </View>

          <View style={s.coverPrepBox}>
            <Text style={s.coverPrepLabel}>PREPARED FOR</Text>
            <Text style={s.coverPrepText}>
              Government Institutions · Public Enterprises · Development Partners{"\n"}
              Universities · Investors · Embassies · Media Organizations
            </Text>
          </View>
        </View>

        <View style={s.coverFooter}>
          <Text style={s.coverFooterText}>BuiltEthiopia</Text>
          <Text style={s.coverFooterRight}>Documenting Ethiopia's Development.</Text>
        </View>
      </Page>

      {/* ── Page 2: Why BuiltEthiopia? ────────────────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={2} />

        <Text style={s.sectionLabel}>VALUE PROPOSITION</Text>
        <Text style={s.sectionTitle}>Why BuiltEthiopia?</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          Ethiopia's government institutions, public enterprises, and development agencies produce
          significant volumes of information each year — project announcements, progress reports,
          statistical data, and official publications. Yet this information is rarely accessible
          in one place, and rarely organized in a way that allows the public to follow a project
          from announcement through completion.
        </Text>

        <View style={s.whyBox}>
          <Text style={s.whyBoxTitle}>The Problem</Text>
          <Text style={s.whyBoxText}>
            Development information is spread across many organizations, websites, and media
            channels. Projects evolve over years — sometimes decades — and are difficult to
            track without a dedicated platform. Official government websites serve important
            communication functions but are not designed to cross-reference projects, link
            organizations, map timelines, or provide searchable public archives.
          </Text>
        </View>

        <Text style={s.subHeading}>What BuiltEthiopia adds</Text>
        {[
          "Connects projects to the organizations responsible for them",
          "Links projects across regions, categories, and development phases",
          "Provides searchable timelines from planning through completion",
          "Organizes official documents, maps, and data in one place",
          "Creates a permanent public record that persists beyond news cycles",
          "Serves researchers, investors, journalists, and citizens in one platform",
        ].map(t => <Bullet key={t} text={t} />)}

        <View style={s.whyStatement}>
          <Text style={s.whyStatementText}>
            "BuiltEthiopia complements — not replaces — official government communication.
            It is the connective layer between what institutions publish and what the public
            can find, understand, and use."
          </Text>
          <View style={s.whyStatementAccent} />
        </View>

        <PageFooter />
      </Page>

      {/* ── Page 3: Introduction & What We Cover ──────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={3} />

        <Text style={s.sectionLabel}>INTRODUCTION</Text>
        <Text style={s.sectionTitle}>Ethiopia's National{"\n"}Development Record</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          BuiltEthiopia is an independent digital platform dedicated to documenting Ethiopia's
          infrastructure, public development, investment projects, urban transformation, and
          national progress. Our mission is to create a reliable, organized, and searchable public
          record of Ethiopia's development — preserving today's progress for future generations
          while improving public access to accurate information.
        </Text>
        <Text style={s.body}>
          Development information is often fragmented across press releases, government websites,
          news articles, and social media. BuiltEthiopia brings this information together into one
          structured platform, allowing users to explore projects, organizations, regions, timelines,
          and official documents in a single place.
        </Text>
        <Text style={s.body}>
          By preserving development information in an organized and searchable format, BuiltEthiopia
          contributes to transparency, historical documentation, research, investment awareness,
          and public engagement.
        </Text>

        <Text style={[s.sectionLabel, { marginTop: 18 }]}>SCOPE OF COVERAGE</Text>
        <Text style={s.sectionTitle}>What We Cover</Text>
        <View style={s.sectionDivider} />
        <Text style={[s.body, { marginBottom: 14 }]}>
          BuiltEthiopia documents projects across Ethiopia's major development sectors:
        </Text>

        <View style={s.row}>
          <View style={s.col}>
            {["Roads and Transportation", "Railways", "Airports", "Housing Developments",
              "Hospitals and Healthcare", "Schools and Universities", "Parks and Public Spaces",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
          <View style={s.colLast}>
            {["Energy and Utilities", "Industrial Parks", "Tourism Projects",
              "Government Buildings", "Smart City Initiatives", "Water and Sanitation",
              "Environmental Projects",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
        </View>

        <PageFooter />
      </Page>

      {/* ── Page 4: Mission, Vision, Platform Overview ─────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={4} />

        <Text style={s.sectionLabel}>MISSION</Text>
        <Text style={s.sectionTitle}>Our Mission</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          To organize Ethiopia's development information into one trusted digital platform that
          promotes transparency, accessibility, historical preservation, and public awareness.
        </Text>

        <Text style={[s.sectionLabel, { marginTop: 22 }]}>VISION</Text>
        <Text style={s.sectionTitle}>Our Vision</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          To become Ethiopia's leading digital archive for infrastructure, investment, urban
          development, and public projects — connecting government institutions, development
          partners, researchers, investors, journalists, and citizens through reliable information.
        </Text>

        <Text style={[s.sectionLabel, { marginTop: 22 }]}>PLATFORM</Text>
        <Text style={s.sectionTitle}>Platform Overview</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          BuiltEthiopia has been designed as a long-term institutional platform rather than a
          traditional news website. It is built to serve governments, researchers, investors,
          journalists, and the general public through structured, verified, and publicly accessible
          development data.
        </Text>
        <Text style={[s.subHeading, { marginTop: 10 }]}>Core Platform Modules</Text>
        <View style={s.row}>
          <View style={s.col}>
            {["National Projects Database", "Organization Directory",
              "Development Timeline", "Interactive Development Map",
              "National Development Dashboard", "Document Library",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
          <View style={s.colLast}>
            {["Media Centre", "Government Partnership Portal",
              "Verification System", "Annual Development Report",
              "Independent Evidence Review", "AI Development Assistant (Planned)",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
        </View>

        <PageFooter />
      </Page>

      {/* ── Page 5: Platform Screenshots ──────────────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={5} />

        <Text style={s.sectionLabel}>PLATFORM IN USE</Text>
        <Text style={s.sectionTitle}>The Platform</Text>
        <View style={s.sectionDivider} />
        <Text style={[s.body, { marginBottom: 6 }]}>
          BuiltEthiopia is a fully operational platform available at builtethiopia.com.
          The following pages illustrate how development information is organized and presented.
        </Text>

        <View style={s.screenshotGrid}>
          <ScreenshotCell
            src={screenshots.dashboard}
            title="National Development Dashboard"
            caption="Real-time overview of 113+ projects across all regions — progress tracking, completion rates, and sector breakdowns."
          />
          <ScreenshotCell
            src={screenshots.projects}
            title="Project Explorer"
            caption="Searchable and filterable database of every documented project with status, category, region, and investment data."
          />
          <ScreenshotCell
            src={screenshots.map}
            title="Interactive Development Map"
            caption="Color-coded map of all projects across Ethiopia's 13 regions — filter by category, status, or region."
          />
          <ScreenshotCell
            src={screenshots.detail}
            title="Project Detail Page"
            caption="Full project profile with description, status, investment value, verification level, timeline, and linked organizations."
          />
        </View>

        <Text style={[s.body, { marginTop: 10, fontSize: 9, color: SLATE2, fontFamily: "Helvetica-Oblique" }]}>
          All pages are publicly accessible at builtethiopia.com without registration or subscription.
        </Text>

        <PageFooter />
      </Page>

      {/* ── Page 6: Editorial Principles ──────────────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={6} />

        <Text style={s.sectionLabel}>EDITORIAL STANDARDS</Text>
        <Text style={s.sectionTitle}>Editorial Principles</Text>
        <View style={s.sectionDivider} />
        <Text style={[s.body, { marginBottom: 18 }]}>
          BuiltEthiopia is guided by five core editorial principles that govern how information
          is collected, verified, published, and corrected across the platform.
        </Text>

        <Principle
          title="Accuracy"
          body="Information is reviewed before publication whenever possible. Factual claims are supported by identifiable sources."
        />
        <Principle
          title="Verification"
          body="Sources are clearly identified and verification status is displayed on every project record. Each entry carries a verification level: Official, Verified, Community, Research, or Archived."
        />
        <Principle
          title="Transparency"
          body="Corrections are welcomed and editorial changes are documented. The platform maintains a public corrections policy and an editorial policy available to all users."
        />
        <Principle
          title="Independence"
          body="Editorial decisions remain independent while encouraging institutional collaboration. BuiltEthiopia does not accept payment for editorial placement."
        />
        <Principle
          title="Public Record"
          body="The platform exists to preserve Ethiopia's development history in an organized and accessible format. Information on BuiltEthiopia is intended to serve the public interest."
        />

        <Text style={[s.body, { marginTop: 18, fontFamily: "Helvetica-Oblique", color: SLATE2 }]}>
          {"BuiltEthiopia's full Editorial Policy and Corrections Policy are available at "}
          <Link src="https://builtethiopia.com/editorial-policy" style={{ color: ORANGE }}>
            builtethiopia.com/editorial-policy
          </Link>
          {" and "}
          <Link src="https://builtethiopia.com/corrections-policy" style={{ color: ORANGE }}>
            builtethiopia.com/corrections-policy
          </Link>
          {"."}
        </Text>

        <PageFooter />
      </Page>

      {/* ── Page 7: Institutional Collaboration ───────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={7} />

        <Text style={s.sectionLabel}>PARTNERSHIPS</Text>
        <Text style={s.sectionTitle}>Institutional Collaboration</Text>
        <View style={s.sectionDivider} />
        <Text style={s.body}>
          BuiltEthiopia welcomes collaboration with government institutions, public enterprises,
          and development organizations. Institutional partners contribute to the accuracy,
          completeness, and authority of the platform's public record.
        </Text>
        <Text style={s.body}>
          Every submission undergoes editorial review before publication. BuiltEthiopia does not
          publish unverified or promotional content. Institutional collaboration is based on shared
          interest in accurate, accessible public information.
        </Text>

        <Text style={s.subHeading}>Eligible Partner Institutions</Text>
        <View style={s.row}>
          <View style={s.col}>
            {["Federal Ministries", "Regional Governments",
              "City Administrations", "Public Enterprises",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
          <View style={s.colLast}>
            {["Universities and Research Institutions", "Development Agencies",
              "Investment Authorities", "International Organizations",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
        </View>

        <Text style={[s.subHeading, { marginTop: 16 }]}>What Institutions Can Share</Text>
        <Text style={[s.body, { marginBottom: 10 }]}>
          Institutions are invited to share publicly available information, including:
        </Text>
        <View style={s.row}>
          <View style={s.col}>
            {["Project Updates", "Press Releases",
              "Reports and Publications", "Maps and GIS Data",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
          <View style={s.colLast}>
            {["Official Documents", "Statistics and Data",
              "Photographs", "Public Announcements",
            ].map(t => <Bullet key={t} text={t} />)}
          </View>
        </View>

        <Text style={[s.body, { marginTop: 16, fontFamily: "Helvetica-Oblique", color: SLATE2 }]}>
          To initiate a partnership or submit information, contact the Government Relations team at
          government@builtethiopia.com or visit builtethiopia.com/government.
        </Text>

        <PageFooter />
      </Page>

      {/* ── Page 8: Leadership & Advisory ─────────────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={8} />

        <Text style={s.sectionLabel}>LEADERSHIP</Text>
        <Text style={s.sectionTitle}>Leadership &amp; Advisory</Text>
        <View style={s.sectionDivider} />
        <Text style={[s.body, { marginBottom: 18 }]}>
          BuiltEthiopia is led by a founding team committed to building Ethiopia's most
          comprehensive and credible development information platform.
        </Text>

        <View style={s.leaderCard}>
          <View style={s.leaderInitials}>
            <Text style={s.leaderInitialsText}>KK</Text>
          </View>
          <Text style={s.leaderName}>Kalid Kayo</Text>
          <Text style={s.leaderTitle}>Founder &amp; Publisher</Text>
          <Text style={s.leaderBio}>
            Founder of BuiltEthiopia and responsible for the platform's vision, editorial
            direction, product development, research strategy, and long-term growth.
          </Text>
          <Text style={s.leaderBio}>
            Leads the development of BuiltEthiopia as Ethiopia's premier digital archive for
            infrastructure, urban development, investment, and public projects.
          </Text>
        </View>

        <View style={s.leaderCard}>
          <View style={s.leaderInitials}>
            <Text style={s.leaderInitialsText}>YS</Text>
          </View>
          <Text style={s.leaderName}>Yared K. Senbeto</Text>
          <Text style={s.leaderTitle}>Strategic Advisor</Text>
          <Text style={s.leaderSpec}>Government Relations &amp; Institutional Partnerships</Text>
          <Text style={s.leaderBio}>
            Provides strategic guidance on institutional engagement and supports collaboration
            with government agencies, public institutions, development organizations, and
            strategic partners.
          </Text>
          <Text style={s.leaderBio}>
            Advises on strengthening relationships that improve the accuracy, accessibility,
            and public value of development information.
          </Text>
        </View>

        <PageFooter />
      </Page>

      {/* ── Page 9: Contact & Invitation ──────────────────────────── */}
      <Page size="A4" style={s.page}>
        <PageHeader pageNum={9} />

        <Text style={s.sectionLabel}>CONTACT</Text>
        <Text style={s.sectionTitle}>Contact Information</Text>
        <View style={s.sectionDivider} />

        <View style={s.contactGrid}>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>WEBSITE</Text>
            <Text style={s.contactValue}>builtethiopia.com</Text>
            <Text style={s.contactSub}>Platform and project database</Text>
          </View>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>GOVERNMENT RELATIONS</Text>
            <Text style={s.contactValue}>government@builtethiopia.com</Text>
            <Text style={s.contactSub}>Institutional partnerships &amp; submissions</Text>
          </View>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>EDITORIAL</Text>
            <Text style={s.contactValue}>editor@builtethiopia.com</Text>
            <Text style={s.contactSub}>Editorial queries &amp; corrections</Text>
          </View>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>MEDIA</Text>
            <Text style={s.contactValue}>media@builtethiopia.com</Text>
            <Text style={s.contactSub}>Press requests &amp; media resources</Text>
          </View>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>GENERAL INFORMATION</Text>
            <Text style={s.contactValue}>info@builtethiopia.com</Text>
            <Text style={s.contactSub}>General inquiries</Text>
          </View>
          <View style={s.contactItem}>
            <Text style={s.contactLabel}>GOVERNMENT PORTAL</Text>
            <Text style={s.contactValue}>builtethiopia.com/government</Text>
            <Text style={s.contactSub}>Selective research and evidence sharing</Text>
          </View>
        </View>

        <View style={s.inviteBox}>
          <Text style={s.inviteTitle}>An Invitation to Collaborate</Text>
          <Text style={s.inviteBody}>
            BuiltEthiopia respectfully invites government institutions, public enterprises,
            universities, development partners, and other organizations to collaborate by sharing
            publicly available development information.
          </Text>
          <Text style={s.inviteBody}>
            Together, we can create a comprehensive and lasting digital record of Ethiopia's
            development — one that serves policymakers, researchers, investors, journalists,
            and citizens for generations to come.
          </Text>
          <Text style={s.inviteMission}>
            BuiltEthiopia seeks long-term institutional collaboration to improve the quality,
            accessibility, and historical preservation of Ethiopia's publicly available
            development information.
          </Text>
          <View style={s.inviteClosing}>
            <View style={s.inviteAccent} />
            <Text style={s.inviteClosingText}>BuiltEthiopia — Documenting Ethiopia's Development.</Text>
          </View>
        </View>

        <PageFooter />
      </Page>
    </Document>
  );
}
