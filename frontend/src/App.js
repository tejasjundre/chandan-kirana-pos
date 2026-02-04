// Glad we're polishing this POS together - here's the cleaned App.js.
import axios from "axios";
import { Component, Fragment, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import {
  cacheGet,
  cacheSet,
  queueAdd,
  queueGetAll,
  queueRemove,
  queueUpdate,
  queueClear,
} from "./offlineDb";

const API_BASE =
  typeof window !== "undefined" && window.location.protocol === "file:"
    ? "http://localhost:5000"
    : "";
const HAS_LOCAL_API = Boolean(API_BASE);
const IS_ELECTRON =
  typeof window !== "undefined" &&
  String(window.navigator?.userAgent || "").toLowerCase().includes("electron");
if (API_BASE) {
  axios.defaults.baseURL = API_BASE;
}

const kiranaItems = {

"धान्य व पीठ":[
{m:"तांदूळ",e:"tandul rice"},
{m:"बासमती तांदूळ",e:"basmati rice"},
{m:"भगर",e:"bhagar"},
{m:"बाजरी",e:"bajri"},
{m:"गहू",e:"gahu wheat"},
{m:"रवा",e:"rava sooji"},
{m:"मैदा",e:"maida flour"},
{m:"बेसन",e:"besan"},
{m:"गरा जाड",e:"gara flour"},
{m:"गरा बारीक",e:"fine flour"},
{m:"पीठी साखर",e:"powder sugar"},
{m:"साखर",e:"sakhar sugar"},
{m:"गूळ",e:"gul jaggery"},
{m:"गूळ पावडर",e:"jaggery powder"},
{m:"लिंबू सत्व",e:"lemon salt"},
{m:"बेकिंग पावडर",e:"baking powder"},
{m:"खाता सोडा",e:"khata soda"},
{m:"फुटाणे डाळ्या",e:"futane"},
{m:"दाळ्या",e:"dalya"},
{m:"मुरमुरे",e:"kurmura"},
{m:"भडंग",e:"bhadang"},
{m:"पोहा कांदा",e:"poha"},
{m:"पोहा मका",e:"poha"},
{m:"पोहा भाजका",e:"poha"},
{m:"रवाळ",e:"raval"},
{m:"मठ",e:"math"},
{m:"चकली पीठ",e:"chakli flour"},
{m:"अनारसे पीठ",e:"anarse flour"},
{m:"लापशी",e:"lapsi"},
{m:"भरडा",e:"bharada"},
{m:"सोयाबीन वडी",e:"soya chunks"}
],

"डाळी व कडधान्य":[
{m:"हरभरा",e:"harbhara chana"},
{m:"मसूर डाळ",e:"masoor dal"},
{m:"मसूर हलगा",e:"masoor"},
{m:"मुग डाळ",e:"moong dal"},
{m:"मठ डाळ",e:"math dal"},
{m:"तुर डाळ",e:"tur dal"},
{m:"उडीद डाळ",e:"udad dal"},
{m:"वटाणा",e:"vatana peas"},
{m:"मठ वटाणा",e:"peas"},
{m:"चवळी",e:"chawli"},
{m:"कुळथ",e:"kulith"},
{m:"अडकी",e:"adki"},
{m:"मूग बुक्का",e:"moong"},
{m:"हरभरा हलगे",e:"chana"},
{m:"अरहर डाळ",e:"arhar dal"}
],

"तेल व मसाले":[
{m:"शेंगदाणा तेल",e:"groundnut oil"},
{m:"तिळाचे तेल",e:"til oil"},
{m:"गोडेतेल",e:"edible oil"},
{m:"खोबरेल तेल",e:"coconut oil"},
{m:"तूप गावरान",e:"ghee"},
{m:"धने",e:"dhania"},
{m:"जीरे",e:"jeera cumin"},
{m:"ओवा",e:"ajwain"},
{m:"मेथी दाणे",e:"methi"},
{m:"मोहरी",e:"rai mustard"},
{m:"खसखस",e:"khaskhas"},
{m:"बडीशेप",e:"saunf"},
{m:"धना पावडर",e:"coriander powder"},
{m:"जीरा पावडर",e:"jeera powder"},
{m:"मिरची पावडर",e:"chili powder"},
{m:"हळद पावडर",e:"turmeric"},
{m:"गरम मसाला",e:"garam masala"},
{m:"चिवडा मसाला",e:"chivda masala"},
{m:"चकली मसाला",e:"chakli masala"},
{m:"पावभाजी मसाला",e:"pav bhaji"},
{m:"सांबर मसाला",e:"sambar"},
{m:"मटन मसाला",e:"mutton masala"},
{m:"किचन किंग मसाला",e:"kitchen king"},
{m:"चिकन मसाला",e:"chicken masala"},
{m:"भाजी मसाला",e:"bhaji masala"},
{m:"बिर्याणी मसाला",e:"biryani masala"},
{m:"कांदा लसूण मसाला",e:"kanda lasun"},
{m:"शोले मसाला",e:"shole masala"},
{m:"पनीर मसाला",e:"paneer masala"},
{m:"कोथमिरे मसाला",e:"kothmir"},
{m:"काळा मसाला",e:"kala masala"},
{m:"खांदेशी मसाला",e:"khandeshi"},
{m:"कस्तुरी मेथी",e:"kasuri methi"},
{m:"चारोळी",e:"charoli"},
{m:"वेलदोडा",e:"cardamom"},
{m:"जायफळ",e:"nutmeg"},
{m:"सुठ",e:"dry ginger"},
{m:"खडा मसाला",e:"whole masala"},
{m:"जवस",e:"flaxseed"}
],

"फरसाण व गोड":[
{m:"भडंग",e:"bhadang"},
{m:"मुरमुरे",e:"kurmura"},
{m:"शेवई",e:"shevai"},
{m:"शेव",e:"shev"},
{m:"भाजी शेव",e:"shev"},
{m:"नायलॉन चिवडा",e:"chivda"},
{m:"टोस्ट",e:"toast"},
{m:"खारी",e:"khari"},
{m:"बिस्कीट",e:"biscuit"},
{m:"मेगी",e:"maggi"},
{m:"पापड",e:"papad"},
{m:"लोणचे",e:"pickle"},
{m:"काजू",e:"cashew"},
{m:"बदाम",e:"almond"},
{m:"मनुके",e:"raisins"},
{m:"खजूर",e:"dates"},
{m:"पिस्ता",e:"pista"},
{m:"हिंग डबी",e:"hing"},
{m:"साखरबत्ती",e:"sugar candy"},
{m:"गुलाब जामून पावडर",e:"gulab jamun mix"}
],

"पूजेचे साहित्य":[
{m:"श्रीफळ",e:"coconut"},
{m:"अगरबत्ती",e:"agarbatti"},
{m:"धूपबत्ती",e:"dhoop"},
{m:"कपूर",e:"camphor"},
{m:"कुंकू",e:"kumkum"},
{m:"शेंदूर",e:"shendur"},
{m:"गुलाल",e:"gulal"},
{m:"पणती",e:"diya"},
{m:"मेणबत्ती",e:"candle"},
{m:"रांगोळी",e:"rangoli"},
{m:"मेहंदी कोन",e:"mehendi"},
{m:"उटणे",e:"ubtan"}
],

"स्नान व सौंदर्य":[
{m:"साबण",e:"soap"},
{m:"निरमा पावडर",e:"nirma"},
{m:"डेटॉल",e:"dettol"},
{m:"फिनेल",e:"phenyl"},
{m:"संतूर साबण",e:"santoor"},
{m:"लक्स साबण",e:"lux"},
{m:"लाईफबॉय साबण",e:"lifebuoy"},
{m:"मोती साबण",e:"moti"},
{m:"पॉण्ड्स पावडर",e:"ponds powder"},
{m:"फेअर अँड लव्हली",e:"fair and lovely"},
{m:"व्हॅसलीन",e:"vaseline"},
{m:"शॅम्पू",e:"shampoo"},
{m:"कंडिशनर",e:"conditioner"},
{m:"कोलगेट",e:"colgate"},
{m:"ब्रश",e:"toothbrush"}
],

"घरगुती स्वच्छता":[
{m:"हर्पिक",e:"harpic"},
{m:"फिनेल",e:"phenyl"},
{m:"टॉयलेट ब्रश",e:"toilet brush"},
{m:"झाडू",e:"broom"},
{m:"विम लिक्विड",e:"vim liquid"},
{m:"किचन क्लिनर",e:"kitchen cleaner"},
{m:"गुडनाईट",e:"goodnight"},
{m:"बल्ब",e:"bulb"},
{m:"काडेपेटी",e:"matchbox"}
],

"इतर":[
{m:"टोमॅटो सॉस",e:"tomato sauce"},
{m:"हँडवॉश",e:"handwash"},
{m:"क्रीम",e:"cream"},
{m:"रवा लाडू मिक्स",e:"ladoo mix"},
{m:"कॅमल पेस्ट",e:"camel paste"},
{m:"बॉक्स",e:"box"},
{m:"जेल",e:"gel"}
]

};


const KIRANA_CATEGORY_KEYS = Object.keys(kiranaItems);
const KIRANA_FLAT_ITEMS = KIRANA_CATEGORY_KEYS.flatMap((category) =>
  (kiranaItems[category] || []).map((item) => ({ ...item, category }))
);

const CATEGORIES = [
  "Oil & Ghee",
  "Dals & Pulses",
  "Rice & Grains",
  "Atta & Flour",
  "Spices",
  "Snacks",
  "Beverages",
  "Dairy",
  "Soaps & Cleaning",
  "Personal Care",
  "Stationery",
  "Other",
];

const STORAGE_KEY = "savedBills";
const PAYMENT_MODES = { CASH: "CASH", UDHARI: "UDHARI" };
const INR = "\u20B9";
const STORE = {
  name: "CHANDAN KIRANA STORE",
  address: "TAKALIMIYA CHOWK",
  phone: "Mo: 9890833661 / 9595122855",
  upiId: "jundresubhas@ybl",
};
const STORE_LOGO_URL =
  typeof window !== "undefined"
    ? new URL("logo.png", window.location.href).toString()
    : "/logo.png";
const MAX_SUGGESTIONS = 8;
const CACHE_KEYS = {
  items: "items",
  customers: "customers",
  bills: "bills",
  ledgerPrefix: "ledger:",
};
const LAST_SYNC_KEY = "lastSyncAt";
const BACKUP_KEY = "backupSnapshots";
const AUTO_BACKUP_KEY = "lastAutoBackupDate";
const AUTO_PRINT_KEY = "autoPrintCash";
const FAVORITES_KEY = "favoriteItems";
const CONFLICT_LOG_KEY = "conflictLogs";
const ERROR_LOG_KEY = "errorLogs";
const ITEM_CODE_KEY = "itemCodeMap";
const CUSTOMER_CODE_KEY = "customerCodeMap";
const STOCK_KEY = "localStockLevels";
const STOCK_LOG_KEY = "stockAdjustments";
const CART_SNAPSHOT_KEY = "cartSnapshot";
const SCAN_ACTIVE_GAP_MS = 80;
const SCAN_IDLE_RESET_MS = 160;
const SCAN_MIN_LEN = 3;
const SECTION_TABS = [
  { key: "billing", label: "Billing" },
  { key: "dashboard", label: "Dashboard" },
  { key: "tools", label: "Backup & Tools" },
];
const SECTION_SUBTITLES = {
  billing: "Billing & Udhari Ledger",
  dashboard: "Sales Dashboard",
  tools: "Backup & Reliability",
};
const MAX_BACKUPS = 12;
const QUEUE_TYPES = {
  addCustomer: "ADD_CUSTOMER",
  addItem: "ADD_ITEM",
  createBill: "CREATE_BILL",
  ledgerTxn: "LEDGER_TXN",
};

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("App crashed", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong.</h2>
          <p>Please reload the app. Your data is safe.</p>
          <button className="btn" onClick={this.handleReload}>
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  // ===== State =====
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [paymentMode, setPaymentMode] = useState(PAYMENT_MODES.CASH);

  const [bills, setBills] = useState([]);
  const [lastBill, setLastBill] = useState(null);
  const [savedBills, setSavedBills] = useState([]);

  const [ledger, setLedger] = useState([]);
  const [ledgerBalance, setLedgerBalance] = useState(0);
  const [txnAmount, setTxnAmount] = useState("");
  const [txnNote, setTxnNote] = useState("");
  const [ledgerFilter, setLedgerFilter] = useState("all");
  const [ledgerSearch, setLedgerSearch] = useState("");

  const [previewBill, setPreviewBill] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [billSearch, setBillSearch] = useState("");
  const [billFilter, setBillFilter] = useState("all");

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [syncQueue, setSyncQueue] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [lastSyncAt, setLastSyncAt] = useState("");
  const [syncRetryCount, setSyncRetryCount] = useState(0);
  const [nextRetryAt, setNextRetryAt] = useState("");
  const retryTimerRef = useRef(null);
  const autoBackupRef = useRef(false);
  const importInputRef = useRef(null);
  const customerImportRef = useRef(null);
  const billConflictTimerRef = useRef(null);
  const stockImportRef = useRef(null);
  const itemNameInputRef = useRef(null);
  const quickAddInputRef = useRef(null);
  const scanBufferRef = useRef("");
  const scanLastKeyRef = useRef(0);
  const scanActiveRef = useRef(false);

  const [backups, setBackups] = useState([]);
  const [selectedBackupId, setSelectedBackupId] = useState("");
  const [backupNotice, setBackupNotice] = useState("");
  const [backupError, setBackupError] = useState("");
  const [backupStatus, setBackupStatus] = useState("");
  const [currentLedgerCount, setCurrentLedgerCount] = useState(0);
  const [autoPrintCash, setAutoPrintCash] = useState(false);
  const [billConflictNotice, setBillConflictNotice] = useState("");
  const [favoriteItemIds, setFavoriteItemIds] = useState([]);
  const [showFavorites, setShowFavorites] = useState(true);
  const [itemSearch, setItemSearch] = useState("");
  const [lastCartAction, setLastCartAction] = useState(null);
  const [conflictLogs, setConflictLogs] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [dbStatus, setDbStatus] = useState("checking");
  const [dbCheckedAt, setDbCheckedAt] = useState("");
  const [selfCheckResults, setSelfCheckResults] = useState([]);
  const [selfCheckAt, setSelfCheckAt] = useState("");
  const [quickAdd, setQuickAdd] = useState("");
  const [quickAddNotice, setQuickAddNotice] = useState("");
  const [itemCodeMap, setItemCodeMap] = useState({});
  const [codeItemId, setCodeItemId] = useState("");
  const [codeValue, setCodeValue] = useState("");
  const [stockLevels, setStockLevels] = useState({});
  const [stockLogs, setStockLogs] = useState([]);
  const [stockItemId, setStockItemId] = useState("");
  const [stockDelta, setStockDelta] = useState("");
  const [stockNote, setStockNote] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [stockNotice, setStockNotice] = useState("");
  const [stockError, setStockError] = useState("");
  const [customerBalances, setCustomerBalances] = useState({});
  const [smsNotice, setSmsNotice] = useState("");
  const [activeSection, setActiveSection] = useState("billing");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [customerCodeMap, setCustomerCodeMap] = useState({});
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSearchNotice, setCustomerSearchNotice] = useState("");
  const [customerImportNotice, setCustomerImportNotice] = useState("");
  const [customerImportError, setCustomerImportError] = useState("");

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [newCustomerCode, setNewCustomerCode] = useState("");

  const [newItem, setNewItem] = useState({
    name: "",
    category: "",
    price: "",
  });

  const [customMode, setCustomMode] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // ===== Derived =====
  const apiOnline = isOnline || HAS_LOCAL_API;
  const cartTotal = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + Number(item.price || 0) * item.quantity,
      0
    );
  }, [cart]);

  const suggestionList = useMemo(() => {
    if (customMode) return [];
    const query = newItem.name.trim();
    if (!query) return [];
    const lowerQuery = query.toLowerCase();

    const pool = kiranaItems[newItem.category]
      ? (kiranaItems[newItem.category] || []).map((item) => ({
          ...item,
          category: newItem.category,
        }))
      : KIRANA_FLAT_ITEMS;

    return pool
      .filter((item) => {
        const local = item.m || "";
        const english = item.e || "";
        return (
          local.includes(query) || english.toLowerCase().includes(lowerQuery)
        );
      })
      .slice(0, MAX_SUGGESTIONS);
  }, [customMode, newItem.name, newItem.category]);

  const filteredLedger = useMemo(() => {
    let rows = ledger;
    if (ledgerFilter !== "all") {
      const now = Date.now();
      const days = ledgerFilter === "7d" ? 7 : 30;
      const cutoff = now - days * 24 * 60 * 60 * 1000;
      rows = rows.filter((t) => {
        if (!t.created_at) return true;
        const ts = new Date(t.created_at).getTime();
        return Number.isNaN(ts) ? true : ts >= cutoff;
      });
    }

    if (!ledgerSearch.trim()) return rows;
    const q = ledgerSearch.trim().toLowerCase();
    return rows.filter((t) => {
      const amount = String(t.amount ?? "").toLowerCase();
      const type = String(t.transaction_type ?? "").toLowerCase();
      const note = String(t.note ?? "").toLowerCase();
      const date = t.created_at
        ? new Date(t.created_at).toLocaleString().toLowerCase()
        : "";
      return (
        amount.includes(q) ||
        type.includes(q) ||
        note.includes(q) ||
        date.includes(q)
      );
    });
  }, [ledger, ledgerFilter, ledgerSearch]);

  const savedBillByNumber = useMemo(() => {
    const map = new Map();
    savedBills.forEach((b) => {
      if (b.bill_number) {
        map.set(b.bill_number, b);
      }
    });
    return map;
  }, [savedBills]);

  const pendingBills = useMemo(() => {
    return syncQueue
      .filter((item) => item.type === QUEUE_TYPES.createBill)
      .map((item) => item.localBill)
      .filter(Boolean);
  }, [syncQueue]);

  const pendingCustomerCount = useMemo(
    () => customers.filter((c) => c.pending).length,
    [customers]
  );
  const pendingItemCount = useMemo(
    () => items.filter((i) => i.pending).length,
    [items]
  );
  const pendingLedgerCount = useMemo(
    () => ledger.filter((t) => t.pending).length,
    [ledger]
  );
  const pendingBillCount = useMemo(
    () => pendingBills.filter(Boolean).length,
    [pendingBills]
  );

  const allBills = useMemo(() => {
    if (!apiOnline) return bills;
    const pending = pendingBills.filter(
      (pendingBill) =>
        !bills.some(
          (b) =>
            String(b.bill_id || b.bill_number) ===
            String(pendingBill.bill_id || pendingBill.bill_number)
        )
    );
    return [...pending, ...bills];
  }, [bills, apiOnline, pendingBills]);

  const filteredBills = useMemo(() => {
    let rows = allBills;
    if (billFilter !== "all") {
      const now = Date.now();
      const days =
        billFilter === "today"
          ? 1
          : billFilter === "7d"
          ? 7
          : 30;
      const cutoff = now - days * 24 * 60 * 60 * 1000;
      rows = rows.filter((b) => {
        const dateValue = b.created_at || b.date;
        if (!dateValue) return false;
        const ts = new Date(dateValue).getTime();
        if (Number.isNaN(ts)) return false;
        if (billFilter === "today") {
          return new Date(dateValue).toDateString() ===
            new Date().toDateString();
        }
        return ts >= cutoff;
      });
    }

    if (!billSearch.trim()) return rows;
    const q = billSearch.trim().toLowerCase();
    return rows.filter((b) => {
      const num = String(b.bill_number || "").toLowerCase();
      const name = String(b.customer_name || "").toLowerCase();
      const amount = String(b.total_amount ?? "").toLowerCase();
      const date = b.created_at
        ? new Date(b.created_at).toLocaleDateString().toLowerCase()
        : "";
      return (
        num.includes(q) ||
        name.includes(q) ||
        amount.includes(q) ||
        date.includes(q)
      );
    });
  }, [allBills, billFilter, billSearch]);

  const pendingCount = syncQueue.length;

  const latestBackup = useMemo(() => {
    if (!backups.length) return null;
    return backups.reduce((latest, current) => {
      if (!latest) return current;
      return new Date(current.created_at) > new Date(latest.created_at)
        ? current
        : latest;
    }, null);
  }, [backups]);

  const currentSummary = useMemo(
    () => ({
      customers: customers.length,
      items: items.length,
      bills: bills.length,
      savedBills: savedBills.length,
      ledger: currentLedgerCount,
      queue: syncQueue.length,
    }),
    [
      customers.length,
      items.length,
      bills.length,
      savedBills.length,
      currentLedgerCount,
      syncQueue.length,
    ]
  );

  const favorites = useMemo(() => {
    if (!favoriteItemIds.length) return [];
    return items.filter((item) =>
      favoriteItemIds.some((id) => idEquals(id, item.item_id))
    );
  }, [favoriteItemIds, items]);

  const filteredItems = useMemo(() => {
    if (!itemSearch.trim()) return items;
    const q = itemSearch.trim().toLowerCase();
    return items.filter((i) => String(i.name || "").toLowerCase().includes(q));
  }, [itemSearch, items]);

  const todayBills = useMemo(() => {
    const today = new Date().toDateString();
    return allBills.filter((b) => {
      const dateValue = b.created_at || b.date;
      if (!dateValue) return false;
      return new Date(dateValue).toDateString() === today;
    });
  }, [allBills]);

  const todaySummary = useMemo(() => {
    const total = todayBills.reduce(
      (sum, b) => sum + Number(b.total_amount || 0),
      0
    );
    const cashTotal = todayBills
      .filter(
        (b) =>
          (b.payment_mode || b.mode) === PAYMENT_MODES.CASH
      )
      .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
    const udhariTotal = todayBills
      .filter(
        (b) =>
          (b.payment_mode || b.mode) === PAYMENT_MODES.UDHARI
      )
      .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
    return {
      count: todayBills.length,
      total,
      cashTotal,
      udhariTotal,
    };
  }, [todayBills]);

  const sectionSubtitle =
    SECTION_SUBTITLES[activeSection] || "Billing & Udhari Ledger";
  const showBilling = activeSection === "billing";
  const showDashboard = activeSection === "dashboard";
  const showTools = activeSection === "tools";

  const queueErrors = useMemo(
    () => syncQueue.filter((item) => item.status === "error"),
    [syncQueue]
  );

  const dbBadge = useMemo(() => {
    if (!apiOnline) {
      return { label: "DB Offline", className: "pill pending" };
    }
    if (dbStatus === "connected") {
      return { label: "DB Connected", className: "pill ok" };
    }
    if (dbStatus === "disconnected") {
      return { label: "DB Not Connected", className: "pill error" };
    }
    return { label: "DB Checking", className: "pill syncing" };
  }, [apiOnline, dbStatus]);

  const topDueCustomers = useMemo(() => {
    return customers
      .map((c) => ({
        ...c,
        balance: getCustomerBalance(c.customer_id),
      }))
      .filter((c) => typeof c.balance === "number" && c.balance > 0)
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);
  }, [customers, customerBalances, ledgerBalance, selectedCustomerId]);

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.trim().toLowerCase();
    return customers.filter((c) => {
      const name = String(c.name || "").toLowerCase();
      const phone = String(c.phone || "").toLowerCase();
      const code = getCustomerCode(c.customer_id).toLowerCase();
      const idValue = String(c.customer_id || "").toLowerCase();
      return (
        name.includes(q) ||
        phone.includes(q) ||
        code.includes(q) ||
        idValue.includes(q)
      );
    });
  }, [customers, customerSearch, customerCodeMap, selectedCustomerId]);

  const customerSuggestions = useMemo(() => {
    if (!customerSearch.trim()) return [];
    const q = customerSearch.trim().toLowerCase();
    return customers
      .filter((c) => {
        const name = String(c.name || "").toLowerCase();
        const phone = String(c.phone || "").toLowerCase();
        const code = getCustomerCode(c.customer_id).toLowerCase();
        const idValue = String(c.customer_id || "").toLowerCase();
        return (
          name.includes(q) ||
          phone.includes(q) ||
          code.includes(q) ||
          idValue.includes(q)
        );
      })
      .slice(0, 8);
  }, [customers, customerSearch, customerCodeMap]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => idEquals(c.customer_id, selectedCustomerId)),
    [customers, selectedCustomerId]
  );

  const recentCustomers = useMemo(() => {
    return allBills
      .filter((b) => b.customer_id)
      .sort(
        (a, b) =>
          new Date(b.created_at || b.date || 0) -
          new Date(a.created_at || a.date || 0)
      )
      .reduce((acc, b) => {
        if (acc.some((c) => idEquals(c.customer_id, b.customer_id)))
          return acc;
        const name =
          b.customer_name || getCustomerName(b.customer_id) || "Customer";
        acc.push({ customer_id: b.customer_id, name });
        return acc;
      }, [])
      .slice(0, 10);
  }, [allBills, customers]);

  const customerBills = useMemo(() => {
    if (!selectedCustomerId) return [];
    return allBills
      .filter((b) => idEquals(b.customer_id, selectedCustomerId))
      .sort(
        (a, b) =>
          new Date(b.created_at || b.date || 0) -
          new Date(a.created_at || a.date || 0)
      )
      .slice(0, 15);
  }, [allBills, selectedCustomerId]);

  const customerBillTotal = useMemo(
    () =>
      customerBills.reduce(
        (sum, b) => sum + Number(b.total_amount || 0),
        0
      ),
    [customerBills]
  );

  const stockOutByItem = useMemo(() => {
    const map = new Map();
    const getItemName = (id, fallback) => {
      if (fallback) return fallback;
      const match = items.find((i) => idEquals(i.item_id, id));
      return match?.name || "Item";
    };
    todayBills.forEach((b) => {
      const source =
        b.items && b.items.length
          ? b
          : savedBillByNumber.get(b.bill_number) || b;
      const rows = Array.isArray(source.items) ? source.items : [];
      rows.forEach((it) => {
        const key = String(it.item_id ?? it.name ?? "unknown");
        const qty = Number(it.quantity || 0);
        const existing = map.get(key) || {
          item_id: it.item_id ?? key,
          name: getItemName(it.item_id, it.name),
          out: 0,
        };
        existing.out += qty;
        map.set(key, existing);
      });
    });
    return Array.from(map.values());
  }, [todayBills, items, savedBillByNumber]);

  const topSellingToday = useMemo(() => {
    return [...stockOutByItem]
      .sort((a, b) => (b.out || 0) - (a.out || 0))
      .slice(0, 10);
  }, [stockOutByItem]);

  const stockInByItem = useMemo(() => {
    const today = new Date().toDateString();
    const map = new Map();
    stockLogs.forEach((log) => {
      if (!log.created_at) return;
      if (new Date(log.created_at).toDateString() !== today) return;
      if (Number(log.delta || 0) <= 0) return;
      const key = String(log.item_id);
      const existing = map.get(key) || {
        item_id: log.item_id,
        name: log.item_name || "Item",
        in: 0,
      };
      existing.in += Number(log.delta || 0);
      map.set(key, existing);
    });
    return Array.from(map.values());
  }, [stockLogs]);

  const dailyStockRows = useMemo(() => {
    const map = new Map();
    stockInByItem.forEach((row) => {
      map.set(String(row.item_id), {
        item_id: row.item_id,
        name: row.name,
        in: row.in,
        out: 0,
      });
    });
    stockOutByItem.forEach((row) => {
      const key = String(row.item_id);
      const existing = map.get(key) || {
        item_id: row.item_id,
        name: row.name,
        in: 0,
        out: 0,
      };
      existing.out += row.out;
      map.set(key, existing);
    });
    return Array.from(map.values()).slice(0, 20);
  }, [stockInByItem, stockOutByItem]);

  const lowStockItems = useMemo(() => {
    return items
      .map((item) => ({
        ...item,
        stock: Number(stockLevels[String(item.item_id)] || 0),
      }))
      .filter((item) => item.stock <= Number(lowStockThreshold || 0))
      .slice(0, 20);
  }, [items, stockLevels, lowStockThreshold]);

  // ===== Data Loaders =====
  const loadItems = async () => {
    if (!apiOnline) {
      const cached = await cacheGet(CACHE_KEYS.items, []);
      setItems(Array.isArray(cached) ? cached : []);
      return;
    }
    try {
      const r = await axios.get("/api/items");
      setItems(Array.isArray(r.data) ? r.data : []);
      cacheSet(CACHE_KEYS.items, Array.isArray(r.data) ? r.data : []);
      if (apiOnline) markSynced();
      markDbConnected();
    } catch (err) {
      console.error("Failed to load items", err);
      addErrorLog("Load items failed", { error: err?.message });
      markDbDisconnected();
      const cached = await cacheGet(CACHE_KEYS.items, []);
      setItems(Array.isArray(cached) ? cached : []);
    }
  };

  const loadCustomers = async () => {
    if (!apiOnline) {
      const cached = await cacheGet(CACHE_KEYS.customers, []);
      setCustomers(Array.isArray(cached) ? cached : []);
      return;
    }
    try {
      const r = await axios.get("/api/customers");
      setCustomers(Array.isArray(r.data) ? r.data : []);
      cacheSet(CACHE_KEYS.customers, Array.isArray(r.data) ? r.data : []);
      if (apiOnline) markSynced();
      markDbConnected();
    } catch (err) {
      console.error("Failed to load customers", err);
      addErrorLog("Load customers failed", { error: err?.message });
      markDbDisconnected();
      const cached = await cacheGet(CACHE_KEYS.customers, []);
      setCustomers(Array.isArray(cached) ? cached : []);
    }
  };

  const loadBills = async () => {
    if (!apiOnline) {
      const cached = await cacheGet(CACHE_KEYS.bills, []);
      setBills(Array.isArray(cached) ? cached : []);
      return;
    }
    try {
      const r = await axios.get("/api/bills");
      setBills(Array.isArray(r.data) ? r.data : []);
      cacheSet(CACHE_KEYS.bills, Array.isArray(r.data) ? r.data : []);
      if (apiOnline) markSynced();
      markDbConnected();
    } catch (err) {
      console.error("Failed to load bills", err);
      addErrorLog("Load bills failed", { error: err?.message });
      markDbDisconnected();
      const cached = await cacheGet(CACHE_KEYS.bills, []);
      setBills(Array.isArray(cached) ? cached : []);
    }
  };

  const loadSavedBills = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setSavedBills(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load saved bills", err);
      setSavedBills([]);
    }
  };

  const refreshLedger = async (customerId = selectedCustomerId) => {
    if (!customerId) {
      setLedger([]);
      setLedgerBalance(0);
      return;
    }
    if (!apiOnline || isTempId(customerId)) {
      const cached = await cacheGet(
        `${CACHE_KEYS.ledgerPrefix}${customerId}`,
        { entries: [], balance: 0 }
      );
      setLedger(Array.isArray(cached.entries) ? cached.entries : []);
      setLedgerBalance(Number(cached.balance || 0));
      return;
    }

    try {
      const [ledgerRes, balanceRes] = await Promise.all([
        axios.get(`/api/transactions/customer/${customerId}`),
        axios.get(`/api/customers/${customerId}/balance`),
      ]);
      const entries = Array.isArray(ledgerRes.data) ? ledgerRes.data : [];
      const balance = Number(balanceRes.data?.balance || 0);
      setLedger(entries);
      setLedgerBalance(balance);
      cacheSet(`${CACHE_KEYS.ledgerPrefix}${customerId}`, {
        entries,
        balance,
      });
      if (apiOnline) markSynced();
      markDbConnected();
    } catch (err) {
      console.error("Failed to refresh ledger", err);
      addErrorLog("Refresh ledger failed", { error: err?.message });
      markDbDisconnected();
    }
  };

  // ===== Effects =====
  useEffect(() => {
    loadItems();
    loadCustomers();
    loadBills();
    loadSavedBills();
    try {
      const storedCart = localStorage.getItem(CART_SNAPSHOT_KEY);
      const parsed = storedCart ? JSON.parse(storedCart) : null;
      if (parsed && Array.isArray(parsed.cart) && parsed.cart.length > 0) {
        setCart(parsed.cart);
        if (parsed.selectedCustomerId) {
          setSelectedCustomerId(normalizeCustomerId(parsed.selectedCustomerId));
        }
        if (parsed.paymentMode) {
          setPaymentMode(parsed.paymentMode);
        }
      }
    } catch (err) {
      console.error("Failed to restore cart snapshot", err);
      addErrorLog("Cart snapshot restore failed", { error: err?.message });
    }
    try {
      const storedBackups = localStorage.getItem(BACKUP_KEY);
      const parsed = storedBackups ? JSON.parse(storedBackups) : [];
      setBackups(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load backups", err);
      setBackups([]);
    }
    try {
      const storedAutoPrint = localStorage.getItem(AUTO_PRINT_KEY);
      if (storedAutoPrint !== null) {
        setAutoPrintCash(storedAutoPrint === "true");
      }
    } catch (err) {
      console.error("Failed to load auto print setting", err);
    }
    try {
      const storedFavorites = localStorage.getItem(FAVORITES_KEY);
      const parsed = storedFavorites ? JSON.parse(storedFavorites) : [];
      setFavoriteItemIds(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load favorites", err);
      setFavoriteItemIds([]);
    }
    try {
      const storedLogs = localStorage.getItem(CONFLICT_LOG_KEY);
      const parsed = storedLogs ? JSON.parse(storedLogs) : [];
      setConflictLogs(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load conflict logs", err);
      setConflictLogs([]);
    }
    try {
      const storedErrors = localStorage.getItem(ERROR_LOG_KEY);
      const parsed = storedErrors ? JSON.parse(storedErrors) : [];
      setErrorLogs(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load error logs", err);
      setErrorLogs([]);
    }
    try {
      const storedCodes = localStorage.getItem(ITEM_CODE_KEY);
      const parsed = storedCodes ? JSON.parse(storedCodes) : {};
      setItemCodeMap(parsed && typeof parsed === "object" ? parsed : {});
    } catch (err) {
      console.error("Failed to load item codes", err);
      setItemCodeMap({});
    }
    try {
      const storedCustomerCodes = localStorage.getItem(CUSTOMER_CODE_KEY);
      const parsed = storedCustomerCodes ? JSON.parse(storedCustomerCodes) : {};
      setCustomerCodeMap(parsed && typeof parsed === "object" ? parsed : {});
    } catch (err) {
      console.error("Failed to load customer codes", err);
      setCustomerCodeMap({});
    }
    try {
      const storedStock = localStorage.getItem(STOCK_KEY);
      const parsed = storedStock ? JSON.parse(storedStock) : {};
      setStockLevels(parsed && typeof parsed === "object" ? parsed : {});
    } catch (err) {
      console.error("Failed to load stock levels", err);
      setStockLevels({});
    }
    try {
      const storedLogs = localStorage.getItem(STOCK_LOG_KEY);
      const parsed = storedLogs ? JSON.parse(storedLogs) : [];
      setStockLogs(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("Failed to load stock logs", err);
      setStockLogs([]);
    }
    try {
      const stored = localStorage.getItem(LAST_SYNC_KEY);
      if (stored) setLastSyncAt(stored);
    } catch (err) {
      console.error("Failed to read last sync time", err);
    }
    queueGetAll().then((items) => {
      const normalized = normalizeQueueItems(items);
      const ordered = [...normalized].sort((a, b) => (a.id || 0) - (b.id || 0));
      setSyncQueue(ordered);
    });
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleError = (event) => {
      const message =
        event?.message || event?.error?.message || "Unhandled error";
      addErrorLog(message, { source: "window.error" });
    };
    const handleRejection = (event) => {
      const message =
        event?.reason?.message || String(event?.reason || "Unhandled rejection");
      addErrorLog(message, { source: "unhandledrejection" });
    };
    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);
    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const snapshot = {
          cart,
          selectedCustomerId,
          paymentMode,
          updated_at: new Date().toISOString(),
        };
        localStorage.setItem(CART_SNAPSHOT_KEY, JSON.stringify(snapshot));
      } catch (err) {
        console.error("Failed to save cart snapshot", err);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [cart, selectedCustomerId, paymentMode]);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    handleFullscreenChange();
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (activeSection !== "billing") return;
    const timeout = setTimeout(() => {
      quickAddInputRef.current?.focus();
    }, 120);
    return () => clearTimeout(timeout);
  }, [activeSection]);

  useEffect(() => {
    if (!apiOnline) {
      clearRetryTimer();
      setSyncRetryCount(0);
      setNextRetryAt("");
    }
    return () => {
      clearRetryTimer();
    };
  }, [apiOnline]);

  useEffect(() => {
    return () => {
      if (billConflictTimerRef.current) {
        clearTimeout(billConflictTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (autoBackupRef.current) return;
    const today = new Date().toISOString().slice(0, 10);
    const lastAuto = localStorage.getItem(AUTO_BACKUP_KEY);
    if (lastAuto === today) {
      autoBackupRef.current = true;
      return;
    }
    const timeout = setTimeout(() => {
      createBackup("Auto Backup", true);
      localStorage.setItem(AUTO_BACKUP_KEY, today);
      autoBackupRef.current = true;
    }, 1500);
    return () => clearTimeout(timeout);
  }, [customers, items, bills, savedBills]);

  useEffect(() => {
    let active = true;
    const refreshLedgerCount = async () => {
      const ids = new Set((customers || []).map((c) => c.customer_id));
      if (selectedCustomerId) ids.add(selectedCustomerId);
      const idList = Array.from(ids);
      if (!idList.length) {
        if (active) setCurrentLedgerCount(0);
        return;
      }
      try {
        const entries = await Promise.all(
          idList.map((id) =>
            cacheGet(`${CACHE_KEYS.ledgerPrefix}${id}`, { entries: [] })
          )
        );
        const total = entries.reduce(
          (sum, entry) => sum + (entry?.entries?.length || 0),
          0
        );
        if (active) setCurrentLedgerCount(total);
      } catch (err) {
        console.error("Failed to compute ledger count", err);
      }
    };
    refreshLedgerCount();
    return () => {
      active = false;
    };
  }, [customers, selectedCustomerId]);

  useEffect(() => {
    let active = true;
    const loadBalances = async () => {
      if (!customers.length) {
        if (active) setCustomerBalances({});
        return;
      }
      const entries = await Promise.all(
        customers.map(async (c) => {
          const cached = await cacheGet(
            `${CACHE_KEYS.ledgerPrefix}${c.customer_id}`,
            null
          );
          return {
            id: c.customer_id,
            balance:
              cached && typeof cached.balance === "number"
                ? cached.balance
                : null,
          };
        })
      );
      if (!active) return;
      const map = {};
      entries.forEach((entry) => {
        map[String(entry.id)] = entry.balance;
      });
      if (selectedCustomerId) {
        map[String(selectedCustomerId)] = ledgerBalance;
      }
      setCustomerBalances(map);
    };
    loadBalances();
    return () => {
      active = false;
    };
  }, [customers, selectedCustomerId, ledgerBalance]);

  useEffect(() => {
    const handler = (event) => {
      if (event.target && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) {
        return;
      }
      if (event.ctrlKey || event.metaKey) return;
      if (scanActiveRef.current) return;
      const key = event.key.toLowerCase();
      if (key === "p") {
        event.preventDefault();
        handlePrintBill();
      } else if (key === "c") {
        event.preventDefault();
        setPaymentMode(PAYMENT_MODES.CASH);
      } else if (key === "u") {
        event.preventDefault();
        setPaymentMode(PAYMENT_MODES.UDHARI);
      } else if (key === "b") {
        event.preventDefault();
        handleCreateBill();
      } else if (key === "+" || key === "=") {
        const lastId = getLastCartItemId(cart, lastCartAction);
        if (lastId) {
          event.preventDefault();
          handleAdjustQuantity(lastId, 1);
        }
      } else if (key === "-") {
        const lastId = getLastCartItemId(cart, lastCartAction);
        if (lastId) {
          event.preventDefault();
          handleAdjustQuantity(lastId, -1);
        }
      } else if (key === "backspace" || key === "delete") {
        const lastId = getLastCartItemId(cart, lastCartAction);
        if (lastId) {
          event.preventDefault();
          handleRemoveFromCart(lastId);
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    cart,
    lastBill,
    paymentMode,
    selectedCustomerId,
    autoPrintCash,
    isOnline,
    ledgerBalance,
    customers,
    lastCartAction,
  ]);

  useEffect(() => {
    const handler = (event) => {
      const target = event.target;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable ||
          target.closest?.('[data-no-scan="true"]'))
      ) {
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const now = Date.now();
      const last = scanLastKeyRef.current || 0;
      const gap = now - last;

      if (gap > SCAN_IDLE_RESET_MS) {
        scanBufferRef.current = "";
        scanActiveRef.current = false;
      }
      scanLastKeyRef.current = now;

      if (event.key === "Enter") {
        if (
          scanBufferRef.current &&
          scanActiveRef.current &&
          scanBufferRef.current.length >= SCAN_MIN_LEN
        ) {
          event.preventDefault();
          handleQuickAddValue(scanBufferRef.current);
        }
        scanBufferRef.current = "";
        scanActiveRef.current = false;
        return;
      }

      if (event.key.length === 1) {
        if (gap <= SCAN_ACTIVE_GAP_MS) {
          scanActiveRef.current = true;
        }
        scanBufferRef.current += event.key;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [items, itemCodeMap]);

  useEffect(() => {
    refreshLedger(selectedCustomerId);
  }, [selectedCustomerId]);

  useEffect(() => {
    if (apiOnline) {
      processSyncQueue();
    }
  }, [apiOnline]);

  // ===== Helpers =====
  const normalizeCustomerId = (value) => {
    if (value === null || value === undefined || value === "") return null;
    const asNumber = Number(value);
    return Number.isNaN(asNumber) ? String(value) : asNumber;
  };

  const isTempId = (value) =>
    typeof value === "string" && value.startsWith("tmp_");

  function idEquals(left, right) {
    return String(left) === String(right);
  }

  function getLastCartItemId(cartState, lastAction) {
    if (lastAction?.item_id) return lastAction.item_id;
    if (cartState && cartState.length) {
      return cartState[cartState.length - 1].item_id;
    }
    return null;
  }

  function getCustomerBalance(customerId) {
    if (!customerId) return null;
    if (idEquals(customerId, selectedCustomerId)) return ledgerBalance;
    const value = customerBalances[String(customerId)];
    return typeof value === "number" ? value : null;
  }

  function getCustomerCode(customerId) {
    if (!customerId) return "";
    return String(customerCodeMap[String(customerId)] || "").trim();
  }

  const formatAmount = (value) => {
    const num = Number(value || 0);
    const fixed = num.toFixed(2);
    return fixed.endsWith(".00") ? fixed.slice(0, -3) : fixed;
  };

  const normalizeName = (value) =>
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");

  const findCustomerMatchInList = (list, payload) => {
    const name = normalizeName(payload?.name);
    if (!name) return null;
    const phone = String(payload?.phone || "").replace(/\D/g, "");
    return (
      list.find((c) => {
        if (c.pending) return false;
        if (normalizeName(c.name) !== name) return false;
        if (!phone) return true;
        const existingPhone = String(c.phone || "").replace(/\D/g, "");
        return existingPhone && existingPhone === phone;
      }) || null
    );
  };

  const findExistingCustomerMatch = (payload) =>
    findCustomerMatchInList(customers, payload);

  const findItemMatchInList = (list, payload) => {
    const name = normalizeName(payload?.name);
    if (!name) return null;
    const price = Number(payload?.price);
    return (
      list.find((i) => {
        if (i.pending) return false;
        if (normalizeName(i.name) !== name) return false;
        if (payload?.category && i.category && payload.category !== i.category) {
          return false;
        }
        if (!Number.isNaN(price) && price > 0) {
          return Math.abs(Number(i.price) - price) < 0.01;
        }
        return true;
      }) || null
    );
  };

  const findExistingItemMatch = (payload) => findItemMatchInList(items, payload);

  const markSynced = () => {
    const nowIso = new Date().toISOString();
    setLastSyncAt(nowIso);
    try {
      localStorage.setItem(LAST_SYNC_KEY, nowIso);
    } catch (err) {
      console.error("Failed to store last sync time", err);
    }
  };

  const generateLocalBillNumber = () => {
    const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `OFF-${stamp}-${rand}`;
  };

  const normalizeQueueItems = (items) => {
    if (!Array.isArray(items)) return [];
    return items.map((item) => ({
      ...item,
      status: item.status || "pending",
      attempts: Number(item.attempts || 0),
      last_error: item.last_error || "",
    }));
  };

  const isDuplicateBillError = (err) => {
    const message = String(
      err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        ""
    ).toLowerCase();
    return (
      message.includes("duplicate") ||
      message.includes("unique") ||
      message.includes("bill_number")
    );
  };

  const isDuplicateError = (err) => {
    const message = String(
      err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        ""
    ).toLowerCase();
    return message.includes("duplicate") || message.includes("unique");
  };

  const notifyBillConflict = () => {
    if (billConflictTimerRef.current) {
      clearTimeout(billConflictTimerRef.current);
    }
    setBillConflictNotice(
      "Bill number conflict on server. New bill number generated."
    );
    addConflictLog("Bill number conflict resolved", { type: "bill" });
    billConflictTimerRef.current = setTimeout(() => {
      setBillConflictNotice("");
    }, 6000);
  };

  const addConflictLog = (message, meta = {}) => {
    const entry = {
      id: `conf_${Date.now()}`,
      created_at: new Date().toISOString(),
      message,
      meta,
    };
    setConflictLogs((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      localStorage.setItem(CONFLICT_LOG_KEY, JSON.stringify(next));
      return next;
    });
  };

  const addErrorLog = (message, meta = {}) => {
    const entry = {
      id: `err_${Date.now()}`,
      created_at: new Date().toISOString(),
      message,
      meta,
    };
    setErrorLogs((prev) => {
      const next = [entry, ...prev].slice(0, 20);
      localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(next));
      return next;
    });
  };

  const markDbConnected = () => {
    setDbStatus("connected");
    setDbCheckedAt(new Date().toISOString());
  };

  const markDbDisconnected = () => {
    setDbStatus("disconnected");
    setDbCheckedAt(new Date().toISOString());
  };

  const setAutoPrintPreference = (value) => {
    setAutoPrintCash(value);
    try {
      localStorage.setItem(AUTO_PRINT_KEY, String(value));
    } catch (err) {
      console.error("Failed to save auto print setting", err);
    }
  };

  const toggleFavorite = (itemId) => {
    setFavoriteItemIds((prev) => {
      const exists = prev.some((id) => idEquals(id, itemId));
      const next = exists
        ? prev.filter((id) => !idEquals(id, itemId))
        : [...prev, itemId].slice(0, 12);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const replaceCustomer = (tempId, finalCustomer, selectedId) => {
    setCustomers((prev) => {
      const withoutTemp = prev.filter(
        (c) => !idEquals(c.customer_id, tempId)
      );
      const hasFinal = withoutTemp.some((c) =>
        idEquals(c.customer_id, finalCustomer.customer_id)
      );
      const next = hasFinal ? withoutTemp : [finalCustomer, ...withoutTemp];
      cacheSet(CACHE_KEYS.customers, next);
      return next;
    });
    migrateCustomerCode(tempId, finalCustomer.customer_id);
    if (idEquals(selectedId, tempId)) {
      setSelectedCustomerId(finalCustomer.customer_id);
      return finalCustomer.customer_id;
    }
    return selectedId;
  };

  const replaceItem = (tempId, finalItem) => {
    setItems((prev) => {
      const withoutTemp = prev.filter((i) => !idEquals(i.item_id, tempId));
      const hasFinal = withoutTemp.some((i) =>
        idEquals(i.item_id, finalItem.item_id)
      );
      const next = hasFinal ? withoutTemp : [finalItem, ...withoutTemp];
      cacheSet(CACHE_KEYS.items, next);
      return next;
    });
    setCart((prev) =>
      prev.map((c) =>
        idEquals(c.item_id, tempId)
          ? {
              ...c,
              item_id: finalItem.item_id,
              name: finalItem.name ?? c.name,
              price: finalItem.price ?? c.price,
            }
          : c
      )
    );
  };

  const replacePendingBill = (localBill, serverBill) => {
    if (!localBill) return;
    setBills((prev) => {
      const filtered = prev.filter(
        (b) => !idEquals(b.bill_id, localBill.bill_id)
      );
      const next = serverBill ? [serverBill, ...filtered] : filtered;
      cacheSet(CACHE_KEYS.bills, next);
      return next;
    });
    setSavedBills((prev) => {
      const filtered = prev.filter(
        (b) => !idEquals(b.bill_id, localBill.bill_id)
      );
      const next = serverBill
        ? [
            ...filtered,
            {
              ...serverBill,
              items: localBill.items || [],
              mode: localBill.payment_mode || localBill.mode,
              customer_id: localBill.customer_id,
              date: new Date().toISOString(),
            },
          ]
        : filtered;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    if (lastBill && idEquals(lastBill.bill_id, localBill.bill_id)) {
      setLastBill(serverBill || null);
    }
  };

  const clearRetryTimer = () => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setNextRetryAt("");
  };

  const scheduleSyncRetry = () => {
    if (!apiOnline) return;
    clearRetryTimer();
    setSyncRetryCount((prev) => {
      const next = Math.min(prev + 1, 5);
      const delay = Math.min(30000, 2000 * Math.pow(2, next - 1));
      const retryAt = Date.now() + delay;
      setNextRetryAt(new Date(retryAt).toISOString());
      retryTimerRef.current = setTimeout(() => {
        processSyncQueue();
      }, delay);
      return next;
    });
  };

  const getCustomerName = (id) => {
    if (!id) return "Walk-in";
    return (
      customers.find((c) => idEquals(c.customer_id, id))?.name || "Walk-in"
    );
  };

  const openPreview = async (bill) => {
    if (!bill) {
      alert("Bill details not available");
      return;
    }
    setPreviewError("");
    setPreviewLoading(true);
    setPreviewBill(bill);
    setLastBill(bill);
    if (bill.customer_id) {
      setSelectedCustomerId(normalizeCustomerId(bill.customer_id));
    }
    setPaymentMode(bill.mode || bill.payment_mode || PAYMENT_MODES.CASH);
    if (Array.isArray(bill.items) && bill.items.length > 0) {
      setPreviewLoading(false);
      return;
    }
    if (bill.bill_id) {
      if (!apiOnline) {
        setPreviewLoading(false);
        setPreviewError("Bill details not available offline");
        return;
      }
      try {
        const r = await axios.get(`/api/bills/${bill.bill_id}`);
        const fullBill = r.data || bill;
        setPreviewBill(fullBill);
        setLastBill(fullBill);
        if (fullBill.customer_id) {
          setSelectedCustomerId(normalizeCustomerId(fullBill.customer_id));
        }
        setPaymentMode(
          fullBill.mode || fullBill.payment_mode || PAYMENT_MODES.CASH
        );
      } catch (err) {
        console.error("Failed to load bill details", err);
        setPreviewError("Failed to load bill details");
      } finally {
        setPreviewLoading(false);
      }
    } else {
      setPreviewLoading(false);
      setPreviewError("Bill details not available");
    }
  };

  const addToQueue = async (item) => {
    const enriched = {
      status: "pending",
      attempts: 0,
      last_error: "",
      ...item,
      created_at: new Date().toISOString(),
    };
    const id = await queueAdd(enriched);
    setSyncQueue((prev) => [...prev, { ...enriched, id }]);
    return id;
  };

  const removeFromQueue = async (id) => {
    await queueRemove(id);
    setSyncQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQueueItem = async (id, patch) => {
    await queueUpdate(id, patch);
    setSyncQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const processSyncQueue = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncError("");

    const queueItems = await queueGetAll();
    const normalizedQueue = normalizeQueueItems(queueItems);
    const orderedQueue = [...normalizedQueue].sort(
      (a, b) => (a.id || 0) - (b.id || 0)
    );
    setSyncQueue(orderedQueue);
    if (!orderedQueue.length) {
      setSyncing(false);
      return;
    }

    const customerIdMap = new Map();
    const itemIdMap = new Map();
    let resolvedSelectedId = selectedCustomerId;
    let hadError = false;

    for (const item of orderedQueue) {
      try {
        const attempts = Number(item.attempts || 0) + 1;
        await updateQueueItem(item.id, {
          status: "syncing",
          last_error: "",
          attempts,
        });

        if (item.type === QUEUE_TYPES.addCustomer) {
          const existing = findExistingCustomerMatch(item.payload);
          if (existing) {
            addConflictLog("Customer merged (name/phone match)", {
              type: "customer",
              temp_id: item.temp_id,
              existing_id: existing.customer_id,
            });
            customerIdMap.set(item.temp_id, existing.customer_id);
            resolvedSelectedId = replaceCustomer(
              item.temp_id,
              existing,
              resolvedSelectedId
            );
            await removeFromQueue(item.id);
            continue;
          }

          let created = null;
          try {
            const res = await axios.post("/api/customers", item.payload);
            created = res.data;
          } catch (err) {
            if (isDuplicateError(err)) {
              const refreshed = await axios.get("/api/customers");
              const match = Array.isArray(refreshed.data)
                ? findCustomerMatchInList(refreshed.data, item.payload)
                : null;
              if (match) {
                addConflictLog("Customer merged (duplicate on server)", {
                  type: "customer",
                  temp_id: item.temp_id,
                  existing_id: match.customer_id,
                });
                customerIdMap.set(item.temp_id, match.customer_id);
                resolvedSelectedId = replaceCustomer(
                  item.temp_id,
                  match,
                  resolvedSelectedId
                );
                await removeFromQueue(item.id);
                continue;
              }
            }
            throw err;
          }

          if (created) {
            customerIdMap.set(item.temp_id, created.customer_id);
            resolvedSelectedId = replaceCustomer(
              item.temp_id,
              created,
              resolvedSelectedId
            );
            addConflictLog("Customer synced", {
              type: "customer",
              temp_id: item.temp_id,
              new_id: created.customer_id,
            });
            await removeFromQueue(item.id);
          }
        } else if (item.type === QUEUE_TYPES.addItem) {
          const existing = findExistingItemMatch(item.payload);
          if (existing) {
            addConflictLog("Item merged (name/price match)", {
              type: "item",
              temp_id: item.temp_id,
              existing_id: existing.item_id,
            });
            itemIdMap.set(item.temp_id, existing.item_id);
            replaceItem(item.temp_id, existing);
            await removeFromQueue(item.id);
            continue;
          }

          let created = null;
          try {
            const res = await axios.post("/api/items", item.payload);
            created = res.data;
          } catch (err) {
            if (isDuplicateError(err)) {
              const refreshed = await axios.get("/api/items");
              const match = Array.isArray(refreshed.data)
                ? findItemMatchInList(refreshed.data, item.payload)
                : null;
              if (match) {
                addConflictLog("Item merged (duplicate on server)", {
                  type: "item",
                  temp_id: item.temp_id,
                  existing_id: match.item_id,
                });
                itemIdMap.set(item.temp_id, match.item_id);
                replaceItem(item.temp_id, match);
                await removeFromQueue(item.id);
                continue;
              }
            }
            throw err;
          }

          if (created) {
            itemIdMap.set(item.temp_id, created.item_id);
            replaceItem(item.temp_id, created);
            addConflictLog("Item synced", {
              type: "item",
              temp_id: item.temp_id,
              new_id: created.item_id,
            });
            await removeFromQueue(item.id);
          }
        } else if (item.type === QUEUE_TYPES.ledgerTxn) {
          const resolvedCustomerId =
            customerIdMap.get(item.payload.customer_id) ||
            item.payload.customer_id;
          if (isTempId(resolvedCustomerId)) {
            throw new Error("Customer not synced yet");
          }
          await axios.post(`/api/transactions/${item.payload.type}`, {
            customer_id: resolvedCustomerId,
            amount: item.payload.amount,
            note: item.payload.note,
          });
          if (item.temp_id && idEquals(resolvedSelectedId, resolvedCustomerId)) {
            setLedger((prev) => {
              const next = prev.map((t) =>
                idEquals(t.transaction_id, item.temp_id)
                  ? { ...t, pending: false }
                  : t
              );
              cacheSet(`${CACHE_KEYS.ledgerPrefix}${resolvedCustomerId}`, {
                entries: next,
                balance: ledgerBalance,
              });
              return next;
            });
          }
          await removeFromQueue(item.id);
        } else if (item.type === QUEUE_TYPES.createBill) {
          const resolvedCustomerId =
            customerIdMap.get(item.payload.customer_id) ||
            item.payload.customer_id;
          if (isTempId(resolvedCustomerId)) {
            throw new Error("Customer not synced yet");
          }
          const resolvedItems = item.payload.items.map((it) => ({
            item_id: itemIdMap.get(it.item_id) || it.item_id,
            quantity: it.quantity,
          }));
          if (resolvedItems.some((it) => isTempId(it.item_id))) {
            throw new Error("Item not synced yet");
          }

          let billRes = null;
          try {
            billRes = await axios.post("/api/bills", {
              customer_id: resolvedCustomerId,
              payment_mode: item.payload.payment_mode,
              items: resolvedItems,
            });
          } catch (err) {
            if (isDuplicateBillError(err)) {
              notifyBillConflict();
              billRes = await axios.post("/api/bills", {
                customer_id: resolvedCustomerId,
                payment_mode: item.payload.payment_mode,
                items: resolvedItems,
              });
            } else {
              throw err;
            }
          }

          if (billRes?.data) {
            const serverBill = {
              ...billRes.data,
              customer_id: resolvedCustomerId,
              customer_name: getCustomerName(resolvedCustomerId),
              total_amount:
                billRes.data?.total_amount ?? item.localBill?.total_amount,
            };
            replacePendingBill(item.localBill, serverBill);
            addConflictLog("Bill synced", {
              type: "bill",
              temp_id: item.temp_id,
              new_id: serverBill.bill_id,
            });
          }
          await removeFromQueue(item.id);
        }
      } catch (err) {
        console.error("Sync failed", err);
        const errorMessage =
          err?.response?.data?.error || err?.message || "Sync failed";
        await updateQueueItem(item.id, {
          status: "error",
          last_error: errorMessage,
        });
        addConflictLog("Sync error", {
          type: item.type,
          temp_id: item.temp_id,
          error: errorMessage,
        });
        addErrorLog("Sync error", { type: item.type, error: errorMessage });
        markDbDisconnected();
        setSyncError("Sync failed. Will retry automatically.");
        hadError = true;
        break;
      }
    }

    setSyncing(false);
    if (apiOnline && !hadError) {
      markSynced();
      markDbConnected();
      setSyncRetryCount(0);
      clearRetryTimer();
    } else if (hadError) {
      scheduleSyncRetry();
    }
    loadItems();
    loadCustomers();
    loadBills();
    refreshLedger(resolvedSelectedId);
  };

  const getQueueItemByTempId = (type, tempId) =>
    syncQueue.find(
      (item) => item.type === type && idEquals(item.temp_id, tempId)
    );

  const getQueueItemForBill = (bill) => {
    if (!bill) return null;
    return syncQueue.find(
      (item) =>
        item.type === QUEUE_TYPES.createBill &&
        item.localBill &&
        idEquals(
          item.localBill.bill_id || item.localBill.bill_number,
          bill.bill_id || bill.bill_number
        )
    );
  };

  const retryQueueItem = async (id) => {
    await updateQueueItem(id, { status: "pending", last_error: "" });
    setSyncError("");
    if (apiOnline) {
      processSyncQueue();
    }
  };

  const renderQueueStatus = (queueItem) => {
    if (!queueItem) {
      return <span className="pill pending">Pending</span>;
    }
    if (queueItem.status === "syncing") {
      return <span className="pill syncing">Syncing</span>;
    }
    if (queueItem.status === "error") {
      return (
        <span className="pill error" title={queueItem.last_error || ""}>
          Failed
        </span>
      );
    }
    return <span className="pill pending">Pending</span>;
  };

  const buildBackupData = async () => {
    const ledgerByCustomer = {};
    const customerIds = new Set(
      (customers || []).map((c) => c.customer_id)
    );
    if (selectedCustomerId) {
      customerIds.add(selectedCustomerId);
    }
    const ids = Array.from(customerIds);
    const ledgerEntries = await Promise.all(
      ids.map((id) =>
        cacheGet(`${CACHE_KEYS.ledgerPrefix}${id}`, {
          entries: [],
          balance: 0,
        }).then((data) => ({ id, data }))
      )
    );
    ledgerEntries.forEach(({ id, data }) => {
      ledgerByCustomer[id] = data;
    });

    const queueItems = await queueGetAll();
    return {
      customers: Array.isArray(customers) ? customers : [],
      items: Array.isArray(items) ? items : [],
      bills: Array.isArray(bills) ? bills : [],
      savedBills: Array.isArray(savedBills) ? savedBills : [],
      ledgerByCustomer,
      queue: normalizeQueueItems(queueItems),
      lastSyncAt,
      selectedCustomerId,
      customerCodeMap,
    };
  };

  const setBackupMessage = (type, message) => {
    if (type === "error") {
      setBackupError(message);
      setBackupNotice("");
    } else {
      setBackupNotice(message);
      setBackupError("");
    }
  };

  const validateBackupPayload = (payload) => {
    if (!payload || typeof payload !== "object") {
      return "Backup file is not a valid JSON object.";
    }
    const isArrayOrUndefined = (value) =>
      value === undefined || Array.isArray(value);
    const isObjectOrUndefined = (value) =>
      value === undefined ||
      (value && typeof value === "object" && !Array.isArray(value));

    if (!isArrayOrUndefined(payload.customers)) {
      return "Invalid customers list in backup.";
    }
    if (!isArrayOrUndefined(payload.items)) {
      return "Invalid items list in backup.";
    }
    if (!isArrayOrUndefined(payload.bills)) {
      return "Invalid bills list in backup.";
    }
    if (!isArrayOrUndefined(payload.savedBills)) {
      return "Invalid savedBills list in backup.";
    }
    if (!isObjectOrUndefined(payload.ledgerByCustomer)) {
      return "Invalid ledger data in backup.";
    }
    if (!isArrayOrUndefined(payload.queue)) {
      return "Invalid queue data in backup.";
    }
    if (!isObjectOrUndefined(payload.customerCodeMap)) {
      return "Invalid customer code data in backup.";
    }
    return "";
  };

  const createBackup = async (label = "Manual Backup", isAuto = false) => {
    try {
      const data = await buildBackupData();
      const snapshot = {
        id: `bk_${Date.now()}`,
        created_at: new Date().toISOString(),
        label,
        is_auto: isAuto,
        data,
      };
      setBackups((prev) => {
        const next = [snapshot, ...prev].slice(0, MAX_BACKUPS);
        localStorage.setItem(BACKUP_KEY, JSON.stringify(next));
        return next;
      });
      if (isAuto) {
        const timeLabel = new Date(snapshot.created_at).toLocaleTimeString();
        setBackupStatus(`Auto backup saved ${timeLabel}`);
        setTimeout(() => setBackupStatus(""), 4000);
      } else {
        setBackupMessage("notice", "Backup created");
      }
    } catch (err) {
      console.error("Backup failed", err);
      if (!isAuto) setBackupMessage("error", "Backup failed");
    }
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const toCsv = (rows, columns) => {
    const header = columns.map((c) => c.label).join(",");
    const lines = rows.map((row) =>
      columns
        .map((c) => {
          const raw = row?.[c.key] ?? "";
          const value = String(raw).replace(/"/g, '""');
          return `"${value}"`;
        })
        .join(",")
    );
    return [header, ...lines].join("\n");
  };

  const exportJson = async () => {
    const data = await buildBackupData();
    const filename = `chandan-pos-backup-${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")}.json`;
    downloadFile(JSON.stringify(data, null, 2), filename, "application/json");
    setBackupMessage("notice", "Backup JSON exported");
  };

  const exportCsvBundle = async () => {
    const data = await buildBackupData();
    const stamp = new Date().toISOString().slice(0, 10);

    const customerCsv = toCsv(data.customers || [], [
      { key: "customer_id", label: "customer_id" },
      { key: "name", label: "name" },
      { key: "phone", label: "phone" },
      { key: "address", label: "address" },
      { key: "pending", label: "pending" },
    ]);
    downloadFile(customerCsv, `customers-${stamp}.csv`, "text/csv");

    const itemCsv = toCsv(data.items || [], [
      { key: "item_id", label: "item_id" },
      { key: "name", label: "name" },
      { key: "category", label: "category" },
      { key: "price", label: "price" },
      { key: "pending", label: "pending" },
    ]);
    setTimeout(
      () =>
        downloadFile(itemCsv, `items-${stamp}.csv`, "text/csv"),
      200
    );

    const billCsv = toCsv(data.bills || [], [
      { key: "bill_id", label: "bill_id" },
      { key: "bill_number", label: "bill_number" },
      { key: "customer_id", label: "customer_id" },
      { key: "customer_name", label: "customer_name" },
      { key: "total_amount", label: "total_amount" },
      { key: "payment_mode", label: "payment_mode" },
      { key: "created_at", label: "created_at" },
      { key: "pending", label: "pending" },
    ]);
    setTimeout(
      () =>
        downloadFile(billCsv, `bills-${stamp}.csv`, "text/csv"),
      400
    );

    const ledgerRows = [];
    Object.entries(data.ledgerByCustomer || {}).forEach(([id, entry]) => {
      (entry?.entries || []).forEach((row) => {
        ledgerRows.push({
          customer_id: id,
          transaction_id: row.transaction_id,
          transaction_type: row.transaction_type,
          amount: row.amount,
          balance_after: row.balance_after,
          note: row.note,
          created_at: row.created_at,
          pending: row.pending,
        });
      });
    });
    const ledgerCsv = toCsv(ledgerRows, [
      { key: "customer_id", label: "customer_id" },
      { key: "transaction_id", label: "transaction_id" },
      { key: "transaction_type", label: "transaction_type" },
      { key: "amount", label: "amount" },
      { key: "balance_after", label: "balance_after" },
      { key: "note", label: "note" },
      { key: "created_at", label: "created_at" },
      { key: "pending", label: "pending" },
    ]);
    setTimeout(
      () =>
        downloadFile(ledgerCsv, `ledger-${stamp}.csv`, "text/csv"),
      600
    );
    setBackupMessage("notice", "CSV files exported");
  };

  const exportDailyReportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const rows = todayBills.map((b) => ({
      bill_number: b.bill_number,
      customer_name: b.customer_name || getCustomerName(b.customer_id),
      total_amount: b.total_amount,
      payment_mode: b.payment_mode || b.mode,
      created_at: b.created_at || b.date,
    }));
    const csv = toCsv(rows, [
      { key: "bill_number", label: "bill_number" },
      { key: "customer_name", label: "customer_name" },
      { key: "total_amount", label: "total_amount" },
      { key: "payment_mode", label: "payment_mode" },
      { key: "created_at", label: "created_at" },
    ]);
    downloadFile(csv, `daily-report-${stamp}.csv`, "text/csv");
    setBackupMessage("notice", "Daily report CSV exported");
  };

  const exportMonthlySalesCsv = () => {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const rows = allBills.filter((b) => {
      const dateValue = b.created_at || b.date;
      if (!dateValue) return false;
      const d = new Date(dateValue);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    const csv = toCsv(
      rows.map((b) => ({
        bill_number: b.bill_number,
        customer_name: b.customer_name || getCustomerName(b.customer_id),
        total_amount: b.total_amount,
        payment_mode: b.payment_mode || b.mode,
        created_at: b.created_at || b.date,
      })),
      [
        { key: "bill_number", label: "bill_number" },
        { key: "customer_name", label: "customer_name" },
        { key: "total_amount", label: "total_amount" },
        { key: "payment_mode", label: "payment_mode" },
        { key: "created_at", label: "created_at" },
      ]
    );
    downloadFile(csv, `monthly-sales-${monthKey}.csv`, "text/csv");
    setBackupMessage("notice", "Monthly sales CSV exported");
  };

  const exportCustomerLedgerCsv = async () => {
    if (!selectedCustomerId) {
      setBackupMessage("error", "Select a customer to export ledger");
      return;
    }
    const cached = await cacheGet(
      `${CACHE_KEYS.ledgerPrefix}${selectedCustomerId}`,
      { entries: [] }
    );
    const rows = (cached.entries || []).map((row) => ({
      transaction_id: row.transaction_id,
      transaction_type: row.transaction_type,
      amount: row.amount,
      balance_after: row.balance_after,
      note: row.note,
      created_at: row.created_at,
    }));
    const csv = toCsv(rows, [
      { key: "transaction_id", label: "transaction_id" },
      { key: "transaction_type", label: "transaction_type" },
      { key: "amount", label: "amount" },
      { key: "balance_after", label: "balance_after" },
      { key: "note", label: "note" },
      { key: "created_at", label: "created_at" },
    ]);
    const name = selectedCustomer?.name || "customer";
    downloadFile(
      csv,
      `ledger-${name}-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv"
    );
    setBackupMessage("notice", "Customer ledger CSV exported");
  };

  const exportLowStockCsv = () => {
    const csv = toCsv(
      lowStockItems.map((item) => ({
        item_id: item.item_id,
        name: item.name,
        stock: item.stock,
      })),
      [
        { key: "item_id", label: "item_id" },
        { key: "name", label: "name" },
        { key: "stock", label: "stock" },
      ]
    );
    downloadFile(
      csv,
      `low-stock-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv"
    );
    setBackupMessage("notice", "Low stock CSV exported");
  };

  const printDailySummary = () => {
    const now = new Date();
    const rows = todayBills
      .map((b) => {
        const name = b.customer_name || getCustomerName(b.customer_id);
        const total = formatAmount(b.total_amount);
        const mode = b.payment_mode || b.mode;
        const time = b.created_at
          ? new Date(b.created_at).toLocaleTimeString()
          : "-";
        return `<tr>
          <td>${b.bill_number || "-"}</td>
          <td>${name}</td>
          <td>${mode || "-"}</td>
          <td>${time}</td>
          <td style="text-align:right">${INR}${total}</td>
        </tr>`;
      })
      .join("");

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #111; }
            h2 { margin-bottom: 4px; }
            .meta { color: #555; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border-bottom: 1px solid #ccc; padding: 6px 4px; text-align: left; }
            th { background: #f5f5f5; }
            .summary { margin-top: 12px; font-weight: 700; }
          </style>
        </head>
        <body>
          <h2>Daily Summary</h2>
          <div class="meta">${STORE.name} • ${now.toLocaleDateString()}</div>
          <table>
            <thead>
              <tr>
                <th>Bill</th>
                <th>Customer</th>
                <th>Mode</th>
                <th>Time</th>
                <th style="text-align:right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <div class="summary">
            Bills: ${todaySummary.count} • Cash: ${INR}${formatAmount(
              todaySummary.cashTotal
            )} • Udhari: ${INR}${formatAmount(
              todaySummary.udhariTotal
            )} • Total: ${INR}${formatAmount(todaySummary.total)}
          </div>
        </body>
      </html>
    `;

    const win = window.open("", "DAILY_SUMMARY", "height=700,width=900");
    if (!win) {
      setBackupMessage("error", "Popup blocked. Please allow popups.");
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const closeDay = async () => {
    const confirmed = window.confirm(
      "Close day? This will create a backup and print today's summary."
    );
    if (!confirmed) return;
    await createBackup("End of Day");
    printDailySummary();
  };

  const runSelfCheck = async () => {
    const results = [];
    try {
      localStorage.setItem("__health_check__", "ok");
      localStorage.removeItem("__health_check__");
      results.push({ label: "LocalStorage", status: "ok" });
    } catch (err) {
      results.push({ label: "LocalStorage", status: "error" });
    }

    try {
      await cacheGet(CACHE_KEYS.items, []);
      results.push({ label: "Item cache", status: "ok" });
    } catch (err) {
      results.push({ label: "Item cache", status: "error" });
    }

    try {
      await cacheGet(CACHE_KEYS.customers, []);
      results.push({ label: "Customer cache", status: "ok" });
    } catch (err) {
      results.push({ label: "Customer cache", status: "error" });
    }

    try {
      await cacheGet(CACHE_KEYS.bills, []);
      results.push({ label: "Bill cache", status: "ok" });
    } catch (err) {
      results.push({ label: "Bill cache", status: "error" });
    }

    if (queueErrors.length > 0) {
      results.push({
        label: "Queue errors",
        status: "warn",
        detail: `${queueErrors.length} items need attention`,
      });
    } else {
      results.push({ label: "Queue errors", status: "ok" });
    }

    if (syncQueue.length > 0) {
      results.push({
        label: "Pending sync",
        status: "warn",
        detail: `${syncQueue.length} items pending`,
      });
    } else {
      results.push({ label: "Pending sync", status: "ok" });
    }

    setSelfCheckResults(results);
    setSelfCheckAt(new Date().toISOString());
  };

  const resetLocalCache = async () => {
    const confirmed = window.confirm(
      "Reset local cache? This clears only local data, not the server."
    );
    if (!confirmed) return;
    try {
      await queueClear();
      await cacheSet(CACHE_KEYS.items, []);
      await cacheSet(CACHE_KEYS.customers, []);
      await cacheSet(CACHE_KEYS.bills, []);
      for (const c of customers) {
        await cacheSet(`${CACHE_KEYS.ledgerPrefix}${c.customer_id}`, {
          entries: [],
          balance: 0,
        });
      }
      const keysToClear = [
        STORAGE_KEY,
        FAVORITES_KEY,
        BACKUP_KEY,
        AUTO_BACKUP_KEY,
        AUTO_PRINT_KEY,
        CONFLICT_LOG_KEY,
        ITEM_CODE_KEY,
        STOCK_KEY,
        STOCK_LOG_KEY,
        LAST_SYNC_KEY,
      ];
      keysToClear.forEach((key) => localStorage.removeItem(key));
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("chandan-pos:")) {
          localStorage.removeItem(key);
        }
      });

      setItems([]);
      setCustomers([]);
      setBills([]);
      setSavedBills([]);
      setCart([]);
      setLedger([]);
      setLedgerBalance(0);
      setSyncQueue([]);
      setBackups([]);
      setFavoriteItemIds([]);
      setItemCodeMap({});
      setStockLevels({});
      setStockLogs([]);
      setConflictLogs([]);
      setLastSyncAt("");
      setSelectedCustomerId(null);
      setSmsNotice("Local cache reset");
      setTimeout(() => setSmsNotice(""), 1500);
      if (apiOnline) {
        loadItems();
        loadCustomers();
        loadBills();
      }
    } catch (err) {
      console.error("Reset cache failed", err);
      setSmsNotice("Reset failed");
      setTimeout(() => setSmsNotice(""), 1500);
    }
  };

  const copyToClipboard = async (text) => {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const success = document.execCommand("copy");
      textArea.remove();
      return success;
    } catch (err) {
      console.error("Clipboard error", err);
      return false;
    }
  };

  const buildUdhariMessage = (customerName, balance) => {
    const dueText =
      typeof balance === "number"
        ? `${INR}${formatAmount(balance)}`
        : "your pending balance";
    return `Namaste ${customerName || "Customer"}, your udhari is ${dueText}. Please pay at your convenience. - ${STORE.name}`;
  };

  const buildBillMessage = (bill, customerName, balance) => {
    if (!bill) return "";
    const total = formatAmount(bill.total_amount || 0);
    const mode = bill.payment_mode || bill.mode || PAYMENT_MODES.CASH;
    const billNo = bill.bill_number || "-";
    const dateValue = bill.created_at || bill.date;
    const dateLabel = dateValue
      ? new Date(dateValue).toLocaleDateString()
      : "";
    const dueLine =
      mode === PAYMENT_MODES.UDHARI && typeof balance === "number"
        ? ` Current due ${INR}${formatAmount(balance)}.`
        : "";
    return `Thank you ${customerName || "Customer"}! Bill ${billNo} on ${dateLabel}: Total ${INR}${total}, Mode ${mode}.${dueLine} - ${STORE.name}`;
  };

  const sendSms = async (phone, message) => {
    if (!message) return;
    if (!phone) {
      setSmsNotice("Customer phone missing.");
      setTimeout(() => setSmsNotice(""), 2000);
      return;
    }

    const copied = await copyToClipboard(message);
    const isMobile =
      (navigator.userAgentData && navigator.userAgentData.mobile) ||
      /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);

    if (isMobile) {
      window.open(`sms:${phone}?body=${encodeURIComponent(message)}`);
      setSmsNotice("SMS draft opened.");
    } else {
      setSmsNotice(
        copied
          ? "SMS text copied. Open your phone SMS app to send."
          : "SMS draft ready."
      );
    }
    setTimeout(() => setSmsNotice(""), 2500);
  };

  const setItemCodeMapping = (code, itemId) => {
    setItemCodeMap((prev) => {
      const next = { ...prev, [code]: itemId };
      localStorage.setItem(ITEM_CODE_KEY, JSON.stringify(next));
      return next;
    });
  };

  function setCustomerCodeMapping(customerId, code) {
    const cleanCode = String(code || "").trim();
    if (!customerId || !cleanCode) return;
    setCustomerCodeMap((prev) => {
      const next = { ...prev, [String(customerId)]: cleanCode };
      localStorage.setItem(CUSTOMER_CODE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function migrateCustomerCode(fromId, toId) {
    if (!fromId || !toId) return;
    const fromKey = String(fromId);
    const toKey = String(toId);
    setCustomerCodeMap((prev) => {
      const code = prev[fromKey];
      if (!code) return prev;
      const next = { ...prev };
      if (!next[toKey]) next[toKey] = code;
      delete next[fromKey];
      localStorage.setItem(CUSTOMER_CODE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const removeItemCodeMapping = (code) => {
    setItemCodeMap((prev) => {
      const next = { ...prev };
      delete next[code];
      localStorage.setItem(ITEM_CODE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleAssignCode = () => {
    const code = codeValue.trim();
    if (!code || !codeItemId) return;
    setItemCodeMapping(code, codeItemId);
    setCodeValue("");
  };

  const handleQuickAddValue = (rawValue) => {
    const raw = String(rawValue || "").trim();
    if (!raw) {
      quickAddInputRef.current?.focus();
      return;
    }
    let code = raw;
    let qty = 1;
    const match = raw.match(/(.+?)\s*[x\*]\s*(\d+)$/i);
    if (match) {
      code = match[1].trim();
      qty = Number(match[2] || 1);
    }

    let item = null;
    if (itemCodeMap[code]) {
      item = items.find((i) => idEquals(i.item_id, itemCodeMap[code]));
    }
    if (!item) {
      item = items.find((i) => idEquals(i.item_id, code));
    }
    if (!item) {
      const lower = code.toLowerCase();
      item = items.find((i) =>
        String(i.name || "").toLowerCase().includes(lower)
      );
    }
    if (!item) {
      setQuickAddNotice("Item not found");
      quickAddInputRef.current?.focus();
      return;
    }
    for (let i = 0; i < qty; i += 1) {
      handleAddToCart(item);
    }
    setQuickAdd("");
    setQuickAddNotice(`Added ${item.name} x${qty}`);
    quickAddInputRef.current?.focus();
    setTimeout(() => setQuickAddNotice(""), 1500);
  };

  const handleQuickAdd = () => {
    handleQuickAddValue(quickAdd);
  };

  const applyStockOut = (lineItems) => {
    if (!lineItems || !lineItems.length) return;
    setStockLevels((prev) => {
      const next = { ...prev };
      lineItems.forEach((it) => {
        const key = String(it.item_id);
        const current = Number(next[key] || 0);
        next[key] = current - Number(it.quantity || 0);
      });
      localStorage.setItem(STOCK_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleStockAdjust = () => {
    if (!stockItemId) return;
    const delta = Number(stockDelta);
    if (!delta) return;
    const item = items.find((i) => idEquals(i.item_id, stockItemId));
    const itemName = item?.name || "Item";
    setStockLevels((prev) => {
      const next = { ...prev };
      const key = String(stockItemId);
      next[key] = Number(next[key] || 0) + delta;
      localStorage.setItem(STOCK_KEY, JSON.stringify(next));
      return next;
    });
    setStockLogs((prev) => {
      const entry = {
        id: `stock_${Date.now()}`,
        item_id: stockItemId,
        item_name: itemName,
        delta,
        note: stockNote.trim(),
        created_at: new Date().toISOString(),
      };
      const next = [entry, ...prev].slice(0, 200);
      localStorage.setItem(STOCK_LOG_KEY, JSON.stringify(next));
      return next;
    });
    setStockDelta("");
    setStockNote("");
    setStockNotice("Stock updated");
    setStockError("");
    setTimeout(() => setStockNotice(""), 1500);
  };

  const exportStockLevels = () => {
    const rows = items.map((item) => ({
      item_id: item.item_id,
      name: item.name,
      stock: Number(stockLevels[String(item.item_id)] || 0),
    }));
    const payload = {
      generated_at: new Date().toISOString(),
      stockLevels,
      items: rows,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `stock-levels-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json"
    );
    setStockNotice("Stock exported");
    setStockError("");
  };

  const importStockLevels = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      let nextLevels = {};
      if (parsed.stockLevels && typeof parsed.stockLevels === "object") {
        nextLevels = parsed.stockLevels;
      } else if (Array.isArray(parsed.items)) {
        parsed.items.forEach((row) => {
          if (!row) return;
          const key = String(row.item_id ?? row.id ?? row.code ?? "");
          if (!key) return;
          nextLevels[key] = Number(row.stock || 0);
        });
      } else if (parsed && typeof parsed === "object") {
        nextLevels = parsed;
      } else {
        throw new Error("Invalid file");
      }
      setStockLevels(nextLevels);
      localStorage.setItem(STOCK_KEY, JSON.stringify(nextLevels));
      setStockNotice("Stock imported");
      setStockError("");
    } catch (err) {
      console.error("Stock import failed", err);
      setStockError("Invalid stock file");
      setStockNotice("");
    } finally {
      event.target.value = "";
    }
  };

  const getBackupSummary = (backup) => {
    const data = backup?.data || {};
    const ledgerCount = Object.values(data.ledgerByCustomer || {}).reduce(
      (sum, entry) => sum + (entry?.entries?.length || 0),
      0
    );
    return {
      customers: data.customers?.length || 0,
      items: data.items?.length || 0,
      bills: data.bills?.length || 0,
      savedBills: data.savedBills?.length || 0,
      ledger: ledgerCount,
      queue: data.queue?.length || 0,
    };
  };

  const downloadBackupSnapshot = (snapshot) => {
    if (!snapshot) return;
    const filename = `chandan-pos-snapshot-${snapshot.created_at
      .replace(/[:.]/g, "-")
      .replace("T", "_")
      .slice(0, 19)}.json`;
    downloadFile(
      JSON.stringify(snapshot, null, 2),
      filename,
      "application/json"
    );
    setBackupMessage("notice", "Latest backup downloaded");
  };

  const restoreBackup = async (backupId) => {
    const backup = backups.find((b) => b.id === backupId);
    if (!backup) return;
    const summary = getBackupSummary(backup);
    const lines = [
      `Customers: ${currentSummary.customers} → ${summary.customers}`,
      `Items: ${currentSummary.items} → ${summary.items}`,
      `Bills: ${currentSummary.bills} → ${summary.bills}`,
      `Saved Bills: ${currentSummary.savedBills} → ${summary.savedBills}`,
      `Ledger Txns: ${currentSummary.ledger} → ${summary.ledger}`,
      `Queue: ${currentSummary.queue} → ${summary.queue}`,
    ];
    const confirmed = window.confirm(
      `Restore backup "${backup.label || "Backup"}"?\n` +
        `Date: ${new Date(backup.created_at).toLocaleString()}\n\n` +
        `${lines.join("\n")}\n\n` +
        "This will replace current local data."
    );
    if (!confirmed) return;

    const data = backup.data || {};
    const nextCustomers = Array.isArray(data.customers) ? data.customers : [];
    const nextItems = Array.isArray(data.items) ? data.items : [];
    const nextBills = Array.isArray(data.bills) ? data.bills : [];
    const nextSavedBills = Array.isArray(data.savedBills)
      ? data.savedBills
      : [];

    setCustomers(nextCustomers);
    setItems(nextItems);
    setBills(nextBills);
    setSavedBills(nextSavedBills);

    cacheSet(CACHE_KEYS.customers, nextCustomers);
    cacheSet(CACHE_KEYS.items, nextItems);
    cacheSet(CACHE_KEYS.bills, nextBills);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSavedBills));

    const nextCustomerCodes =
      data.customerCodeMap && typeof data.customerCodeMap === "object"
        ? data.customerCodeMap
        : {};
    setCustomerCodeMap(nextCustomerCodes);
    localStorage.setItem(
      CUSTOMER_CODE_KEY,
      JSON.stringify(nextCustomerCodes)
    );

    const ledgerByCustomer = data.ledgerByCustomer || {};
    await Promise.all(
      Object.entries(ledgerByCustomer).map(([id, entry]) =>
        cacheSet(`${CACHE_KEYS.ledgerPrefix}${id}`, entry)
      )
    );

    const restoredSelectedId = data.selectedCustomerId || null;
    const finalSelectedId =
      restoredSelectedId &&
      nextCustomers.some((c) => idEquals(c.customer_id, restoredSelectedId))
        ? restoredSelectedId
        : null;
    setSelectedCustomerId(finalSelectedId);
    if (finalSelectedId && ledgerByCustomer[finalSelectedId]) {
      setLedger(ledgerByCustomer[finalSelectedId].entries || []);
      setLedgerBalance(
        Number(ledgerByCustomer[finalSelectedId].balance || 0)
      );
    } else {
      setLedger([]);
      setLedgerBalance(0);
    }

    await queueClear();
    if (Array.isArray(data.queue)) {
      for (const item of data.queue) {
        const { id, ...rest } = item || {};
        await queueAdd(rest);
      }
    }
    const refreshedQueue = normalizeQueueItems(await queueGetAll());
    setSyncQueue(
      [...refreshedQueue].sort((a, b) => (a.id || 0) - (b.id || 0))
    );

    if (data.lastSyncAt) {
      setLastSyncAt(data.lastSyncAt);
      localStorage.setItem(LAST_SYNC_KEY, data.lastSyncAt);
    }

    setBackupMessage("notice", "Backup restored");
  };

  const normalizeBackupPayload = (payload) => {
    const data = payload || {};
    return {
      customers: Array.isArray(data.customers) ? data.customers : [],
      items: Array.isArray(data.items) ? data.items : [],
      bills: Array.isArray(data.bills) ? data.bills : [],
      savedBills: Array.isArray(data.savedBills) ? data.savedBills : [],
      ledgerByCustomer:
        data.ledgerByCustomer && typeof data.ledgerByCustomer === "object"
          ? data.ledgerByCustomer
          : {},
      queue: Array.isArray(data.queue) ? data.queue : [],
      lastSyncAt: data.lastSyncAt || "",
      selectedCustomerId: data.selectedCustomerId ?? null,
      customerCodeMap:
        data.customerCodeMap && typeof data.customerCodeMap === "object"
          ? data.customerCodeMap
          : {},
    };
  };

  const handleImportBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setBackupNotice("");
      setBackupError("");
      const text = await file.text();
      const parsed = JSON.parse(text);
      const payloadToValidate =
        parsed && parsed.data && parsed.created_at ? parsed.data : parsed;
      const validationError = validateBackupPayload(payloadToValidate);
      if (validationError) {
        setBackupMessage("error", validationError);
        return;
      }
      const snapshot =
        parsed && parsed.data && parsed.created_at
          ? {
              ...parsed,
              id: parsed.id || `bk_import_${Date.now()}`,
              label: parsed.label || "Imported Backup",
              is_auto: false,
              data: normalizeBackupPayload(parsed.data),
            }
          : {
              id: `bk_import_${Date.now()}`,
              created_at: new Date().toISOString(),
              label: parsed?.label || "Imported Backup",
              is_auto: false,
              data: normalizeBackupPayload(parsed),
            };

      setBackups((prev) => {
        const next = [snapshot, ...prev].slice(0, MAX_BACKUPS);
        localStorage.setItem(BACKUP_KEY, JSON.stringify(next));
        return next;
      });
      setSelectedBackupId(snapshot.id);
      setBackupMessage("notice", "Backup imported. Preview and restore if needed.");
    } catch (err) {
      console.error("Import failed", err);
      setBackupMessage("error", "Invalid backup file");
    } finally {
      event.target.value = "";
    }
  };

  const handleSuggestionSelect = (suggestion) => {
    const name = suggestion.m || suggestion.e || "";
    setNewItem((prev) => ({ ...prev, name }));
    setShowSuggestions(false);
  };

  const handleEnableCustomMode = () => {
    setCustomMode(true);
    setShowSuggestions(false);
  };

  const handleDisableCustomMode = () => {
    setCustomMode(false);
    setNewItem((prev) => ({ ...prev, name: "" }));
    setShowSuggestions(true);
  };

  const splitCsvLine = (line) => {
    return line
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((value) =>
        value
          .trim()
          .replace(/^"|"$/g, "")
          .replace(/""/g, '"')
      );
  };

  const normalizeCustomerImportRow = (row) => {
    if (!row || typeof row !== "object") return null;
    const name = String(row.name || row.customer || row.customer_name || "").trim();
    if (!name) return null;
    const phone = String(
      row.phone || row.mobile || row.mbno || row.phone_no || row.mobile_no || ""
    ).trim();
    const address = String(row.address || row.addr || row.location || "").trim();
    const code = String(
      row.code || row.customer_code || row.customerCode || row.cust_code || ""
    ).trim();
    return { name, phone, address, code };
  };

  const parseCustomerCsv = (text) => {
    const lines = String(text || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) return [];
    const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
    const indexMap = {
      code: header.findIndex((h) =>
        ["code", "customer_code", "cust_code", "customer code"].includes(h)
      ),
      name: header.findIndex((h) =>
        ["name", "customer", "customer_name"].includes(h)
      ),
      phone: header.findIndex((h) =>
        ["phone", "mobile", "mbno", "phone_no", "mobile_no"].includes(h)
      ),
      address: header.findIndex((h) =>
        ["address", "addr", "location"].includes(h)
      ),
    };

    const hasHeader = indexMap.name !== -1;
    const rows = hasHeader ? lines.slice(1) : lines;

    return rows
      .map((line) => {
        const cols = splitCsvLine(line);
        if (hasHeader) {
          return normalizeCustomerImportRow({
            code: indexMap.code >= 0 ? cols[indexMap.code] : "",
            name: indexMap.name >= 0 ? cols[indexMap.name] : "",
            phone: indexMap.phone >= 0 ? cols[indexMap.phone] : "",
            address: indexMap.address >= 0 ? cols[indexMap.address] : "",
          });
        }
        return normalizeCustomerImportRow({
          code: cols[0],
          name: cols[1],
          phone: cols[2],
          address: cols[3],
        });
      })
      .filter(Boolean);
  };

  const buildCustomerImportList = (payload) => {
    if (Array.isArray(payload)) {
      return payload
        .map((row) => normalizeCustomerImportRow(row))
        .filter(Boolean);
    }
    if (payload && typeof payload === "object" && Array.isArray(payload.customers)) {
      return payload.customers
        .map((row) => normalizeCustomerImportRow(row))
        .filter(Boolean);
    }
    return [];
  };

  // ===== Actions =====
  const handleImportCustomers = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setCustomerImportNotice("");
    setCustomerImportError("");

    try {
      const text = await file.text();
      const isJson = file.name.toLowerCase().endsWith(".json");
      const rows = isJson
        ? buildCustomerImportList(JSON.parse(text))
        : parseCustomerCsv(text);

      if (!rows.length) {
        setCustomerImportError("No valid customers found in file.");
        return;
      }

      let created = 0;
      let matched = 0;
      let codesSet = 0;
      let skipped = 0;
      let errors = 0;
      const pendingCodeAssignments = [];

      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (!row?.name) {
          skipped += 1;
          continue;
        }
        const payload = {
          name: row.name,
          phone: row.phone,
          address: row.address,
        };
        const existing = findCustomerMatchInList(customers, payload);
        if (existing) {
          matched += 1;
          if (row.code) {
            setCustomerCodeMapping(existing.customer_id, row.code);
            codesSet += 1;
          }
          continue;
        }

        if (!apiOnline) {
          const tempId = `tmp_cust_${Date.now()}_${i}`;
          const localCustomer = {
            customer_id: tempId,
            ...payload,
            pending: true,
          };
          setCustomers((prev) => {
            const next = [localCustomer, ...prev];
            cacheSet(CACHE_KEYS.customers, next);
            return next;
          });
          await addToQueue({
            type: QUEUE_TYPES.addCustomer,
            temp_id: tempId,
            payload,
          });
          if (row.code) {
            setCustomerCodeMapping(tempId, row.code);
            codesSet += 1;
          }
          created += 1;
          continue;
        }

        try {
          const res = await axios.post("/api/customers", payload);
          const createdCustomer = res.data;
          created += 1;
          if (row.code && createdCustomer?.customer_id) {
            setCustomerCodeMapping(createdCustomer.customer_id, row.code);
            codesSet += 1;
          } else if (row.code) {
            pendingCodeAssignments.push({ payload, code: row.code });
          }
        } catch (err) {
          if (isDuplicateError(err)) {
            try {
              const refreshed = await axios.get("/api/customers");
              const match = Array.isArray(refreshed.data)
                ? findCustomerMatchInList(refreshed.data, payload)
                : null;
              if (match) {
                matched += 1;
                if (row.code) {
                  setCustomerCodeMapping(match.customer_id, row.code);
                  codesSet += 1;
                }
                continue;
              }
            } catch (innerErr) {
              console.error("Duplicate check failed", innerErr);
            }
          }
          errors += 1;
        }
      }

      if (apiOnline) {
        await loadCustomers();
        if (pendingCodeAssignments.length) {
          const cached = await cacheGet(CACHE_KEYS.customers, []);
          pendingCodeAssignments.forEach((entry) => {
            const match = findCustomerMatchInList(cached, entry.payload);
            if (match) {
              setCustomerCodeMapping(match.customer_id, entry.code);
              codesSet += 1;
            }
          });
        }
      }

      setCustomerImportNotice(
        `Imported: ${created} new, ${matched} matched, ${codesSet} codes set, ${skipped} skipped, ${errors} errors`
      );
    } catch (err) {
      console.error("Customer import failed", err);
      setCustomerImportError("Import failed. Check file format.");
    } finally {
      event.target.value = "";
    }
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.name.trim()) return alert("Enter name");

    try {
      if (!apiOnline) {
        const tempId = `tmp_cust_${Date.now()}`;
        const localCustomer = {
          customer_id: tempId,
          ...newCustomer,
          pending: true,
        };
        setCustomers((prev) => {
          const next = [localCustomer, ...prev];
          cacheSet(CACHE_KEYS.customers, next);
          return next;
        });
        await addToQueue({
          type: QUEUE_TYPES.addCustomer,
          temp_id: tempId,
          payload: newCustomer,
        });
        alert("Saved offline. Will sync when online.");
        setNewCustomer({ name: "", phone: "", address: "" });
        if (newCustomerCode.trim()) {
          setCustomerCodeMapping(tempId, newCustomerCode);
        }
        setNewCustomerCode("");
        return;
      }

      const res = await axios.post("/api/customers", newCustomer);
      alert("Customer Added");
      setNewCustomer({ name: "", phone: "", address: "" });
      if (newCustomerCode.trim()) {
        const createdCustomer = res?.data;
        if (createdCustomer?.customer_id) {
          setCustomerCodeMapping(createdCustomer.customer_id, newCustomerCode);
        } else {
          const cached = await cacheGet(CACHE_KEYS.customers, []);
          const match = findCustomerMatchInList(cached, newCustomer);
          if (match) {
            setCustomerCodeMapping(match.customer_id, newCustomerCode);
          }
        }
        setNewCustomerCode("");
      }
      loadCustomers();
      markDbConnected();
    } catch (err) {
      console.error("Failed to add customer", err);
      addErrorLog("Add customer failed", { error: err?.message });
      markDbDisconnected();
      if (!apiOnline) {
        alert("Saved offline. Will sync when online.");
      } else {
        alert("Failed to add customer");
      }
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name.trim()) return alert("Enter item name");
    const price = Number(newItem.price);
    if (!price || price <= 0) return alert("Enter valid price");

    try {
      if (!apiOnline) {
        const tempId = `tmp_item_${Date.now()}`;
        const localItem = {
          item_id: tempId,
          name: newItem.name,
          category: newItem.category,
          price,
          pending: true,
        };
        setItems((prev) => {
          const next = [localItem, ...prev];
          cacheSet(CACHE_KEYS.items, next);
          return next;
        });
        await addToQueue({
          type: QUEUE_TYPES.addItem,
          temp_id: tempId,
          payload: { ...newItem, price },
        });
        alert("Saved offline. Will sync when online.");
        setNewItem({ name: "", category: "", price: "" });
        setCustomMode(false);
        setShowSuggestions(true);
        itemNameInputRef.current?.focus();
        return;
      }

      await axios.post("/api/items", {
        ...newItem,
        price,
      });
      alert("Item Added");
      setNewItem({ name: "", category: "", price: "" });
      setCustomMode(false);
      setShowSuggestions(true);
      loadItems();
      markDbConnected();
      itemNameInputRef.current?.focus();
    } catch (err) {
      console.error("Failed to add item", err);
      addErrorLog("Add item failed", { error: err?.message });
      markDbDisconnected();
      if (!apiOnline) {
        alert("Saved offline. Will sync when online.");
      } else {
        alert("Failed to add item");
      }
    }
  };

  const handleAddToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item_id === item.item_id);
      setLastCartAction({
        item_id: item.item_id,
        prevQuantity: existing ? existing.quantity : 0,
        name: item.name,
      });
      if (existing) {
        return prev.map((c) =>
          c.item_id === item.item_id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [
        ...prev,
        {
          ...item,
          price: Number(item.price || 0),
          quantity: 1,
        },
      ];
    });
  };

  const handleAdjustQuantity = (itemId, delta) => {
    setCart((prev) => {
      const target = prev.find((c) => c.item_id === itemId);
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((c) => c.item_id !== itemId);
      }
      return prev.map((c) =>
        c.item_id === itemId ? { ...c, quantity: nextQty } : c
      );
    });
  };

  const undoLastAdd = () => {
    if (!lastCartAction) return;
    setCart((prev) => {
      const target = prev.find((c) => c.item_id === lastCartAction.item_id);
      if (!target) return prev;
      if (lastCartAction.prevQuantity <= 0) {
        return prev.filter((c) => c.item_id !== lastCartAction.item_id);
      }
      return prev.map((c) =>
        c.item_id === lastCartAction.item_id
          ? { ...c, quantity: lastCartAction.prevQuantity }
          : c
      );
    });
    setLastCartAction(null);
  };

  const handleRemoveFromCart = (itemId) => {
    setCart((prev) => prev.filter((c) => c.item_id !== itemId));
  };

  const handleLedgerTxn = async (type) => {
    if (!selectedCustomerId) return alert("Select customer");
    const amount = Number(txnAmount);
    if (!amount || amount <= 0) return alert("Enter valid amount");
    if (type === "credit" && amount > ledgerBalance) {
      return alert("Credit amount cannot be more than current balance");
    }

    try {
      const noteValue = txnNote.trim() || undefined;

      if (!apiOnline || isTempId(selectedCustomerId)) {
        const nowIso = new Date().toISOString();
        const isCredit = type === "credit";
        const nextBalance = isCredit
          ? Number(ledgerBalance) - amount
          : Number(ledgerBalance) + amount;
        const localTxn = {
          transaction_id: `tmp_txn_${Date.now()}`,
          customer_id: selectedCustomerId,
          amount,
          transaction_type: isCredit ? "CREDIT" : "DEBIT",
          balance_after: nextBalance,
          note: noteValue,
          created_at: nowIso,
          pending: true,
        };
        const nextLedger = [localTxn, ...ledger];
        setLedger(nextLedger);
        setLedgerBalance(nextBalance);
        cacheSet(`${CACHE_KEYS.ledgerPrefix}${selectedCustomerId}`, {
          entries: nextLedger,
          balance: nextBalance,
        });
        await addToQueue({
          type: QUEUE_TYPES.ledgerTxn,
          temp_id: localTxn.transaction_id,
          payload: {
            customer_id: selectedCustomerId,
            amount,
            type,
            note: noteValue,
          },
        });
        setTxnAmount("");
        setTxnNote("");
        alert("Saved offline. Will sync when online.");
        return;
      }

      await axios.post(`/api/transactions/${type}`, {
        customer_id: selectedCustomerId,
        amount,
        note: noteValue,
      });
      setTxnAmount("");
      setTxnNote("");
      refreshLedger(selectedCustomerId);
      markDbConnected();
    } catch (err) {
      console.error("Ledger update failed", err);
      addErrorLog("Ledger update failed", { error: err?.message });
      markDbDisconnected();
      alert("Ledger update failed");
    }
  };

  const handleDebit = () => handleLedgerTxn("debit");
  const handleCredit = () => handleLedgerTxn("credit");

  const previewItems = Array.isArray(previewBill?.items)
    ? previewBill.items
    : [];
  const previewTotal = previewBill
    ? Number(
        previewBill.total_amount ??
          previewItems.reduce(
            (sum, item) =>
              sum + Number(item.price || 0) * Number(item.quantity || 0),
            0
          )
      )
    : 0;
  const previewDateValue =
    previewBill?.date || previewBill?.created_at || null;
  const previewDateLabel = previewDateValue
    ? new Date(previewDateValue).toLocaleString()
    : "-";
  const previewCustomerName = previewBill
    ? previewBill.customer_name || getCustomerName(previewBill.customer_id)
    : "Walk-in";
  const previewCustomerCode =
    previewBill && previewBill.customer_id
      ? getCustomerCode(previewBill.customer_id)
      : "";
  const previewMode = previewBill
    ? previewBill.mode || previewBill.payment_mode || PAYMENT_MODES.CASH
    : PAYMENT_MODES.CASH;

  const handleCreateBill = async () => {
    if (!selectedCustomerId) return alert("Select customer");
    if (cart.length === 0) return alert("Cart empty");

    try {
      const payload = {
        customer_id: selectedCustomerId,
        payment_mode: paymentMode,
        items: cart.map((c) => ({
          item_id: c.item_id,
          quantity: c.quantity,
        })),
      };

      if (!apiOnline || isTempId(selectedCustomerId)) {
        const nowIso = new Date().toISOString();
        const localBillNumber = generateLocalBillNumber();
        const localBill = {
          bill_id: `tmp_bill_${Date.now()}`,
          bill_number: localBillNumber,
          customer_id: selectedCustomerId,
          customer_name: getCustomerName(selectedCustomerId),
          total_amount: cartTotal,
          payment_mode: paymentMode,
          mode: paymentMode,
          items: cart,
          created_at: nowIso,
          date: nowIso,
          pending: true,
        };

        setLastBill(localBill);
        setCart([]);

        setBills((prev) => {
          const next = [localBill, ...prev];
          cacheSet(CACHE_KEYS.bills, next);
          return next;
        });

        setSavedBills((prev) => {
          const next = [...prev, { ...localBill, date: nowIso }];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });

        applyStockOut(cart);

        if (paymentMode === PAYMENT_MODES.UDHARI) {
          const nextBalance = Number(ledgerBalance) + Number(cartTotal);
          const localTxn = {
            transaction_id: `tmp_txn_${Date.now()}`,
            customer_id: selectedCustomerId,
            amount: Number(cartTotal),
            transaction_type: "DEBIT",
            balance_after: nextBalance,
            note: `Bill ${localBillNumber}`,
            created_at: nowIso,
            pending: true,
          };
          const nextLedger = [localTxn, ...ledger];
          setLedger(nextLedger);
          setLedgerBalance(nextBalance);
          cacheSet(`${CACHE_KEYS.ledgerPrefix}${selectedCustomerId}`, {
            entries: nextLedger,
            balance: nextBalance,
          });
        }

        await addToQueue({
          type: QUEUE_TYPES.createBill,
          temp_id: localBill.bill_id,
          payload,
          localBill,
        });

        if (paymentMode === PAYMENT_MODES.CASH && autoPrintCash) {
          setTimeout(() => handlePrintBill(localBill), 150);
        }

        alert("Bill saved offline. Will sync when online.");
        return;
      }

      let r = null;
      try {
        r = await axios.post("/api/bills", payload);
      } catch (err) {
        if (isDuplicateBillError(err)) {
          notifyBillConflict();
          r = await axios.post("/api/bills", payload);
        } else {
          throw err;
        }
      }
      const totalAmount = r.data?.total_amount ?? cartTotal;

      const billRecord = {
        ...r.data,
        total_amount: totalAmount,
        items: cart,
        mode: paymentMode,
        customer_id: selectedCustomerId,
      };

      setLastBill(billRecord);
      setCart([]);

      setSavedBills((prev) => {
        const next = [
          ...prev,
          { ...billRecord, date: new Date().toISOString() },
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });

      applyStockOut(cart);

      if (paymentMode === PAYMENT_MODES.CASH && autoPrintCash) {
        setTimeout(() => handlePrintBill(billRecord), 150);
      }

      loadBills();
      refreshLedger(selectedCustomerId);
      markDbConnected();
    } catch (err) {
      console.error("Failed to create bill", err);
      addErrorLog("Create bill failed", { error: err?.message });
      markDbDisconnected();
      alert("Failed to create bill");
    }
  };

  const handlePrintBill = async (bill = lastBill) => {
    if (!bill) {
      alert("Create or select a bill first");
      return;
    }

    const billItems = Array.isArray(bill.items) ? bill.items : [];
    if (billItems.length === 0) {
      alert("Bill items not available for print");
      return;
    }

    const now = new Date();
    const line = "*".repeat(32);
    const dash = "-".repeat(32);

    const billMode =
      bill.mode || bill.payment_mode || PAYMENT_MODES.CASH;
    const billTotal = Number(bill.total_amount ?? cartTotal);
    const billCustomerId = bill.customer_id ?? selectedCustomerId;

    const customerName =
      customers.find((c) => idEquals(c.customer_id, billCustomerId))?.name ||
      "Walk-in";

    let previousDue = 0;
    if (billCustomerId) {
      if (!apiOnline || isTempId(billCustomerId)) {
        const fallbackBalance = idEquals(
          billCustomerId,
          selectedCustomerId
        )
          ? ledgerBalance
          : 0;
        const cached = await cacheGet(
          `${CACHE_KEYS.ledgerPrefix}${billCustomerId}`,
          { entries: [], balance: fallbackBalance }
        );
        const currentBalance = Number(cached.balance ?? fallbackBalance ?? 0);
        previousDue =
          billMode === PAYMENT_MODES.UDHARI
            ? currentBalance - billTotal
            : currentBalance;
      } else {
        try {
          const r = await axios.get(
            `/api/customers/${billCustomerId}/balance`
          );
          const balance = Number(r.data?.balance || 0);
          previousDue =
            billMode === PAYMENT_MODES.UDHARI ? balance - billTotal : balance;
        } catch (err) {
          console.error("Failed to fetch previous due", err);
        }
      }
    }

    const upiUrl = `upi://pay?pa=${STORE.upiId}`;
    const upiQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
      upiUrl
    )}`;

    const itemRows = billItems
      .map((i) => {
        const name = String(i.name || "");
        const qty = String(i.quantity || 0);
        const amount = formatAmount(
          Number(i.price || 0) * Number(i.quantity || 0)
        );
        return `<tr>
          <td class="col-item">${name}</td>
          <td class="col-qty">${qty}</td>
          <td class="col-amt">${INR}${amount}</td>
        </tr>`;
      })
      .join("");

    const remainingDue =
      billMode === PAYMENT_MODES.UDHARI
        ? previousDue + billTotal
        : previousDue;

    const shouldShowUdhari =
      billMode === PAYMENT_MODES.UDHARI || previousDue > 0;

    const customerCode = billCustomerId
      ? getCustomerCode(billCustomerId)
      : "";

    const billWindow = window.open("", "PRINT", "height=720,width=520");
    if (!billWindow) {
      alert("Popup blocked. Please allow popups to print.");
      return;
    }
    const showPreviewToolbar = IS_ELECTRON;

    billWindow.document.write(`
<html>
<head>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    font-family: "Consolas", "Courier New", monospace;
    font-size: 12px;
    line-height: 1.25;
    width: 72mm;
    margin: 0;
    padding: 0;
  }
  .print-toolbar {
    position: sticky;
    top: 0;
    display: ${showPreviewToolbar ? "flex" : "none"};
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    background: #f4f4f4;
    border-bottom: 1px solid #ddd;
  }
  .print-toolbar button {
    font-size: 12px;
    padding: 6px 10px;
    border-radius: 6px;
    border: 1px solid #bbb;
    background: #fff;
    cursor: pointer;
  }
  .center { text-align: center; }
  .meta { display: flex; justify-content: space-between; }
  .meta span { display: inline-block; min-width: 70px; }
  .divider { border-top: 1px dashed #000; margin: 8px 0; }
  .brand { text-align: center; }
  .brand img { width: 60mm; max-width: 100%; height: auto; display: block; margin: 0 auto 6px; }
  .brand h3 { margin: 4px 0 2px; font-size: 16px; letter-spacing: 0.5px; }
  .brand p { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 4px 0; vertical-align: top; font-size: 12px; }
  th { text-align: left; border-bottom: 1px dashed #000; }
  .col-item { width: 60%; padding-right: 6px; word-break: break-word; }
  .col-qty { width: 12%; text-align: right; }
  .col-amt { width: 28%; text-align: right; }
  .total-row { border-top: 1px dashed #000; }
  .total-row td { padding-top: 6px; font-weight: bold; }
  img { max-width: 100%; }
  @media print {
    .print-toolbar { display: none; }
  }
</style>
</head>
<body>

<div class="print-toolbar">
  <button onclick="window.print()">Print</button>
  <button onclick="window.close()">Close</button>
</div>

<p class="center">${line}</p>

<div class="brand">
  ${
    STORE_LOGO_URL
      ? `<img src="${STORE_LOGO_URL}" alt="${STORE.name}" />`
      : ""
  }
  <h3>${STORE.name}</h3>
  <p>${STORE.address}</p>
  <p>${STORE.phone}</p>
</div>

<p class="center">${line}</p>

<p>Bill No : ${bill.bill_number || "-"}</p>
<div class="meta"><span>Date</span><span>${now.toLocaleDateString()}</span></div>
<div class="meta"><span>Time</span><span>${now.toLocaleTimeString()}</span></div>

<p><b>Customer:</b> ${customerName}</p>
${customerCode ? `<p><b>Customer Code:</b> ${customerCode}</p>` : ""}

<div class="divider"></div>
<table>
  <thead>
    <tr>
      <th class="col-item">Item</th>
      <th class="col-qty">Qty</th>
      <th class="col-amt">Amt</th>
    </tr>
  </thead>
  <tbody>
    ${itemRows}
    <tr class="total-row">
      <td class="col-item">TOTAL</td>
      <td class="col-qty"></td>
      <td class="col-amt">${INR}${formatAmount(billTotal)}</td>
    </tr>
  </tbody>
</table>
<p>Mode ${billMode}</p>

${
  shouldShowUdhari
    ? `<p>${dash}</p>
       <p>Previous Udhari ${INR}${formatAmount(previousDue)}</p>
       ${
         billMode === PAYMENT_MODES.UDHARI
           ? `<p>Today Udhari ${INR}${formatAmount(billTotal)}</p>`
           : ""
       }
       <h3>Remaining Udhari ${INR}${formatAmount(remainingDue)}</h3>`
    : ""
}

<div class="divider"></div>

<p class="center">UPI: ${STORE.upiId}</p>
<div class="center">
  <img src="${upiQrUrl}" />
</div>

<p class="center">${line}</p>
<p class="center">आपल्या विश्वासाबद्दल धन्यवाद 🙏</p>
<p class="center">!!!!!! पुन्हा आवश्य भेट द्या !!!!!!</p>
<p class="center">🙏प्रामाणिक सेवा आणि स्पष्ट व्यवहार हीच आमची ओळख🙏</p>
<p class="center">${line}</p>

</body>
</html>
`);

    billWindow.document.close();
    billWindow.focus();
    if (!showPreviewToolbar) {
      billWindow.print();
    }
  };

  const toggleFullscreen = async () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenEnabled) {
        alert("Fullscreen not supported on this browser.");
        return;
      }
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.error("Failed to toggle fullscreen", err);
    }
  };

  // ===== Render =====
  return (
    <div className={`container ${isFullscreen ? "fullscreen" : ""}`}>
      <div className={`sync-banner ${isOnline ? "online" : "offline"}`}>
        <div className="sync-left">
          <span className={`sync-dot ${isOnline ? "online" : "offline"}`} />
          <span className="sync-label">
            {isOnline ? "Online" : "Offline mode"}
          </span>
          <span className="sync-status">
            {syncing
              ? "Syncing..."
              : pendingCount > 0
              ? `${pendingCount} pending`
              : isOnline
              ? "All synced"
              : "Saved locally"}
          </span>
          {billConflictNotice ? (
            <span className="sync-warning">{billConflictNotice}</span>
          ) : null}
          <span className="sync-status">
            Last sync{" "}
            {lastSyncAt ? new Date(lastSyncAt).toLocaleString() : "-"}
          </span>
          <span className="backup-badge">
            Backup{" "}
            {latestBackup
              ? new Date(latestBackup.created_at).toLocaleString()
              : "-"}
            {latestBackup ? (
              <span className="backup-badge-tag">
                {latestBackup.is_auto ? "Auto" : "Manual"}
              </span>
            ) : null}
          </span>
          <span className={dbBadge.className}>{dbBadge.label}</span>
          {backupStatus ? (
            <span className="backup-status">{backupStatus}</span>
          ) : null}
          {syncRetryCount > 0 ? (
            <span className="sync-status">Retry {syncRetryCount}</span>
          ) : null}
          {nextRetryAt ? (
            <span className="sync-status">
              Next retry {new Date(nextRetryAt).toLocaleTimeString()}
            </span>
          ) : null}
        </div>
        <div className="sync-right">
          {syncError ? <span className="sync-error">{syncError}</span> : null}
          {isOnline && pendingCount > 0 && !syncing ? (
            <button className="btn btn-small" onClick={processSyncQueue}>
              Sync now
            </button>
          ) : null}
        </div>
      </div>

      <div className="brand-header">
        <div className="brand-logo-wrap">
          <img
            className="brand-logo"
            src={STORE_LOGO_URL}
            alt="Chandan Kirana Store"
          />
        </div>
        <div className="brand-text">
          <h1 className="title brand-title">Chandan Kirana POS</h1>
          <div className="brand-subtitle">{sectionSubtitle}</div>
        </div>
        <div className="brand-metrics">
          <div className="metric-card">
            <div className="metric-label">Today Bills</div>
            <div className="metric-value">{todaySummary.count}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Today Sales</div>
            <div className="metric-value">
              {INR}
              {formatAmount(todaySummary.total)}
            </div>
          </div>
        </div>
        <div className="brand-actions">
          <button className="btn btn-ghost btn-small" onClick={toggleFullscreen}>
            {isFullscreen ? "Exit Full Screen" : "Full Screen"}
          </button>
        </div>
      </div>

      <div className="section-tabs">
        {SECTION_TABS.map((section) => (
          <button
            key={section.key}
            className={`section-tab ${
              activeSection === section.key ? "is-active" : ""
            }`}
            onClick={() => setActiveSection(section.key)}
          >
            {section.label}
          </button>
        ))}
      </div>

      {/* Add Customer */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Add Customer</h3>
          {pendingCustomerCount > 0 ? (
            <span className="section-meta">
              {pendingCustomerCount} pending
            </span>
          ) : null}
        </div>
        <input
          placeholder="Name"
          value={newCustomer.name}
          onChange={(e) =>
            setNewCustomer((prev) => ({ ...prev, name: e.target.value }))
          }
        />
        <input
          placeholder="Phone"
          value={newCustomer.phone}
          onChange={(e) =>
            setNewCustomer((prev) => ({ ...prev, phone: e.target.value }))
          }
        />
        <input
          placeholder="Address"
          value={newCustomer.address}
          onChange={(e) =>
            setNewCustomer((prev) => ({ ...prev, address: e.target.value }))
          }
        />
        <input
          placeholder="Customer Code (optional)"
          value={newCustomerCode}
          onChange={(e) => setNewCustomerCode(e.target.value)}
        />
        <button className="btn" onClick={handleAddCustomer}>
          Add Customer
        </button>
        <button
          className="btn btn-ghost btn-small"
          onClick={() => customerImportRef.current?.click()}
        >
          Import Customers
        </button>
        <input
          ref={customerImportRef}
          type="file"
          accept=".csv,application/json"
          style={{ display: "none" }}
          onChange={handleImportCustomers}
        />
        {customerImportError ? (
          <div className="backup-message error">{customerImportError}</div>
        ) : null}
        {customerImportNotice ? (
          <div className="backup-message notice">{customerImportNotice}</div>
        ) : null}
        {pendingCustomerCount > 0 ? (
          <div className="sync-list">
            {customers
              .filter((c) => c.pending)
              .map((c) => {
                const queueItem = getQueueItemByTempId(
                  QUEUE_TYPES.addCustomer,
                  c.customer_id
                );
                return (
                  <div className="sync-row" key={`cust-${c.customer_id}`}>
                    <span>{c.name}</span>
                    <div className="sync-row-actions">
                      {renderQueueStatus(queueItem)}
                      {queueItem?.status === "error" ? (
                        <button
                          className="btn btn-ghost btn-small"
                          onClick={() => retryQueueItem(queueItem.id)}
                        >
                          Retry
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
          </div>
        ) : null}
      </div>
      )}

      {/* Add Item */}
      {showBilling && (
        <div className="card">
        <h3>Add Item</h3>

        <input
          placeholder={customMode ? "Type custom item..." : "Search item..."}
          value={newItem.name}
          onChange={(e) => {
            const value = e.target.value;
            setNewItem((prev) => ({ ...prev, name: value }));
            if (!customMode) setShowSuggestions(true);
          }}
          ref={itemNameInputRef}
          autoComplete="off"
        />

        {!customMode && showSuggestions && suggestionList.length > 0 && (
          <div
            style={{
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 10,
              padding: 6,
              marginBottom: 10,
              background: "rgba(15,23,42,0.85)",
            }}
          >
            {suggestionList.map((s, i) => (
              <div
                key={`${s.m || s.e}-${i}`}
                style={{
                  padding: "8px 10px",
                  cursor: "pointer",
                  borderRadius: 8,
                }}
                onClick={() => handleSuggestionSelect(s)}
              >
                <div>{s.m || s.e}</div>
                {s.e && (
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>
                    {s.e}
                  </div>
                )}
                {!kiranaItems[newItem.category] && s.category && (
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    {s.category}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!customMode ? (
          <div
            style={{ color: "#c9a43b", cursor: "pointer", marginBottom: 12 }}
            onClick={handleEnableCustomMode}
          >
            + Type Custom Item
          </div>
        ) : (
          <div
            style={{ color: "#f87171", cursor: "pointer", marginBottom: 12 }}
            onClick={handleDisableCustomMode}
          >
            Back to Suggestions
          </div>
        )}

        <select
          value={newItem.category}
          onChange={(e) => {
            setNewItem((prev) => ({ ...prev, category: e.target.value }));
            setShowSuggestions(true);
          }}
        >
          <option value="">Select Category</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          placeholder="Price"
          type="number"
          min="0"
          step="0.01"
          value={newItem.price}
          onChange={(e) =>
            setNewItem((prev) => ({ ...prev, price: e.target.value }))
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddItem();
            }
          }}
        />

        <button className="btn" onClick={handleAddItem}>
          Add Item
        </button>
      </div>
      )}

      {/* Select Customer */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Select Customer</h3>
        </div>
        {recentCustomers.length > 0 ? (
          <div className="recent-customers-block">
            <div className="section-meta">Recent customers</div>
            <div className="recent-customers-grid">
              {recentCustomers.map((c) => (
                <button
                  key={`recent-${c.customer_id}`}
                  className="btn btn-ghost btn-small recent-customer-btn"
                  onClick={() =>
                    setSelectedCustomerId(normalizeCustomerId(c.customer_id))
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <input
          placeholder="Search by name, code, or phone"
          value={customerSearch}
          onChange={(e) => {
            setCustomerSearch(e.target.value);
            setCustomerSearchNotice("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && customerSuggestions.length > 0) {
              e.preventDefault();
              const first = customerSuggestions[0];
              const codeLabel = getCustomerCode(first.customer_id);
              setSelectedCustomerId(normalizeCustomerId(first.customer_id));
              setCustomerSearchNotice(
                `Selected ${first.name}${codeLabel ? ` (${codeLabel})` : ""}`
              );
            }
          }}
        />
        {customerSuggestions.length > 0 ? (
          <div className="customer-suggestions">
            {customerSuggestions.map((c) => {
              const code = getCustomerCode(c.customer_id);
              return (
                <button
                  key={`suggest-${c.customer_id}`}
                  className="btn btn-ghost btn-small"
                  onClick={() =>
                    setSelectedCustomerId(normalizeCustomerId(c.customer_id))
                  }
                >
                  {code ? `[${code}] ` : ""}
                  {c.name}
                </button>
              );
            })}
          </div>
        ) : null}
        {customerSearchNotice ? (
          <div className="section-meta">{customerSearchNotice}</div>
        ) : null}
        <select
          value={selectedCustomerId ?? ""}
          onChange={(e) =>
            setSelectedCustomerId(normalizeCustomerId(e.target.value))
          }
        >
          <option value="">Choose</option>
          {filteredCustomers.map((c) => (
            <option key={c.customer_id} value={c.customer_id}>
              {getCustomerCode(c.customer_id)
                ? `[${getCustomerCode(c.customer_id)}] `
                : ""}
              {c.name}
              {(() => {
                const bal = getCustomerBalance(c.customer_id);
                if (typeof bal === "number") {
                  return bal > 0
                    ? ` • Due ${INR}${formatAmount(bal)}`
                    : " • Clear";
                }
                return "";
              })()}
              {c.pending ? " (Pending)" : ""}
            </option>
          ))}
        </select>
        {selectedCustomer ? (
          <div className="customer-status">
            <span className="section-meta">
              Status:{" "}
              {(() => {
                const bal = getCustomerBalance(selectedCustomer.customer_id);
                if (typeof bal !== "number") return "Unknown";
                return bal > 0
                  ? `Due ${INR}${formatAmount(bal)}`
                  : "Clear";
              })()}
            </span>
            {getCustomerCode(selectedCustomer.customer_id) ? (
              <span className="section-meta">
                Code: {getCustomerCode(selectedCustomer.customer_id)}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      )}

      {/* Top Due Customers */}
      {showDashboard && (
        <div className="card">
        <div className="section-head">
          <h3>Top Due Customers</h3>
          <span className="section-meta">Highest balances</span>
        </div>
        {topDueCustomers.length === 0 ? (
          <div className="section-meta">No dues found.</div>
        ) : (
          topDueCustomers.map((c) => (
            <div className="item-row" key={`due-${c.customer_id}`}>
              <div>{c.name}</div>
              <div>
                {INR}
                {formatAmount(c.balance)}
              </div>
            </div>
          ))
        )}
      </div>
      )}

      {/* Udhari Ledger */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Udhari Ledger</h3>
          {pendingLedgerCount > 0 ? (
            <span className="section-meta">
              {pendingLedgerCount} pending
            </span>
          ) : null}
        </div>
        {!selectedCustomerId ? (
          <div>Select a customer to view ledger.</div>
        ) : (
          <>
            <div className="item-row">
              <div>Current Balance</div>
              <div
                style={{
                  color: ledgerBalance > 0 ? "#f87171" : "#34d399",
                  fontWeight: 600,
                }}
              >
                {INR}
                {formatAmount(ledgerBalance)}
              </div>
            </div>

            <div className="sms-block">
              <div className="section-meta">Udhari SMS Draft</div>
              <div className="sms-preview">
                {buildUdhariMessage(
                  selectedCustomer?.name,
                  ledgerBalance
                )}
              </div>
              <div className="sms-actions">
                <button
                  className="btn btn-ghost btn-small"
                  onClick={() =>
                    sendSms(
                      selectedCustomer?.phone,
                      buildUdhariMessage(
                        selectedCustomer?.name,
                        ledgerBalance
                      )
                    )
                  }
                  disabled={ledgerBalance <= 0}
                >
                  Send Udhari Reminder
                </button>
                {smsNotice ? (
                  <span className="section-meta">{smsNotice}</span>
                ) : null}
              </div>
            </div>

            <input
              placeholder="Enter amount"
              type="number"
              min="0"
              step="0.01"
              value={txnAmount}
              onChange={(e) => setTxnAmount(e.target.value)}
            />
            <input
              placeholder="Note (optional)"
              value={txnNote}
              onChange={(e) => setTxnNote(e.target.value)}
            />

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                className="btn"
                onClick={handleDebit}
                disabled={!txnAmount || Number(txnAmount) <= 0}
              >
                Add Udhari (Debit)
              </button>
              <button
                className="btn"
                onClick={handleCredit}
                disabled={
                  !txnAmount ||
                  Number(txnAmount) <= 0 ||
                  Number(txnAmount) > ledgerBalance
                }
              >
                Payment Received (Credit)
              </button>
            </div>

            <div style={{ marginTop: 12 }}>
              <input
                placeholder="Search amount, type, note, date"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
              />
              <div style={{ marginBottom: 10 }}>
                <select
                  value={ledgerFilter}
                  onChange={(e) => setLedgerFilter(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </div>

              {filteredLedger.length === 0 ? (
                <div>No transactions yet.</div>
              ) : (
                filteredLedger.map((t, index) => {
                  const queueItem = t.pending
                    ? getQueueItemByTempId(
                        QUEUE_TYPES.ledgerTxn,
                        t.transaction_id
                      )
                    : null;
                  return (
                    <div
                      className="item-row"
                      key={t.transaction_id || `txn-${index}`}
                    >
                      <div>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 700,
                            background:
                              t.transaction_type === "DEBIT"
                                ? "rgba(248,113,113,0.2)"
                                : "rgba(52,211,153,0.2)",
                            color:
                              t.transaction_type === "DEBIT"
                                ? "#f87171"
                                : "#34d399",
                          }}
                        >
                          {t.transaction_type}
                        </span>
                        {t.pending ? renderQueueStatus(queueItem) : null}
                        <br />
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          {t.created_at
                            ? new Date(t.created_at).toLocaleString()
                            : "-"}
                        </span>
                        {t.note ? (
                          <>
                            <br />
                            <span style={{ fontSize: 12, color: "#94a3b8" }}>
                              {t.note}
                            </span>
                          </>
                        ) : null}
                      </div>
                      <div>
                        {INR}
                        {formatAmount(t.amount)}
                        <br />
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          Bal {INR}
                          {formatAmount(t.balance_after)}
                        </span>
                        {queueItem?.status === "error" ? (
                          <div style={{ marginTop: 6 }}>
                            <button
                              className="btn btn-ghost btn-small"
                              onClick={() => retryQueueItem(queueItem.id)}
                            >
                              Retry
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
      )}

      {/* Items */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Items</h3>
          <div className="section-actions">
            {pendingItemCount > 0 ? (
              <span className="section-meta">{pendingItemCount} pending</span>
            ) : null}
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={showFavorites}
                onChange={(e) => setShowFavorites(e.target.checked)}
              />
              Show favorites
            </label>
          </div>
        </div>

        <div className="quick-add">
          <input
            placeholder="Quick add (code or name, e.g. rice x2)"
            value={quickAdd}
            onChange={(e) => setQuickAdd(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleQuickAdd();
              }
            }}
            ref={quickAddInputRef}
          />
          <button className="btn btn-ghost btn-small" onClick={handleQuickAdd}>
            Add
          </button>
          {quickAddNotice ? (
            <span className="section-meta">{quickAddNotice}</span>
          ) : null}
        </div>

        <div className="code-assign">
          <select
            value={codeItemId}
            onChange={(e) => setCodeItemId(e.target.value)}
          >
            <option value="">Assign code to item</option>
            {items.map((i) => (
              <option key={`code-${i.item_id}`} value={i.item_id}>
                {i.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Code / barcode"
            value={codeValue}
            onChange={(e) => setCodeValue(e.target.value)}
          />
          <button className="btn btn-ghost btn-small" onClick={handleAssignCode}>
            Save Code
          </button>
        </div>

        <input
          placeholder="Search items..."
          value={itemSearch}
          onChange={(e) => setItemSearch(e.target.value)}
        />

        {showFavorites && favorites.length > 0 ? (
          <div className="favorites-bar">
            {favorites.map((item) => (
              <button
                key={`fav-${item.item_id}`}
                className="fav-chip"
                onClick={() => handleAddToCart(item)}
              >
                {item.name}
              </button>
            ))}
          </div>
        ) : null}
        {filteredItems.length === 0 && <div>No items found.</div>}
        {filteredItems.map((i) => {
          const queueItem = i.pending
            ? getQueueItemByTempId(QUEUE_TYPES.addItem, i.item_id)
            : null;
          const isFavorite = favoriteItemIds.some((id) =>
            idEquals(id, i.item_id)
          );
          return (
            <div className="item-row" key={i.item_id}>
              <div>
                {i.name} {INR}
                {formatAmount(i.price)}
                {i.pending ? renderQueueStatus(queueItem) : null}
              </div>
              <div className="item-actions">
                <button className="btn" onClick={() => handleAddToCart(i)}>
                  Add
                </button>
                <button
                  className={`btn btn-ghost btn-small ${
                    isFavorite ? "is-active" : ""
                  }`}
                  onClick={() => toggleFavorite(i.item_id)}
                >
                  {isFavorite ? "★" : "☆"}
                </button>
                {queueItem?.status === "error" ? (
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => retryQueueItem(queueItem.id)}
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Inventory & Alerts */}
      {showDashboard && (
        <div className="card">
        <div className="section-head">
          <h3>Inventory & Alerts</h3>
          <div className="section-actions">
            <span className="section-meta">Local stock only</span>
            {lowStockItems.length > 0 ? (
              <span className="pill pending">
                Low stock {lowStockItems.length}
              </span>
            ) : (
              <span className="pill syncing">Stock OK</span>
            )}
          </div>
        </div>

        <div className="stock-controls">
          <select
            value={stockItemId}
            onChange={(e) => setStockItemId(e.target.value)}
          >
            <option value="">Select item</option>
            {items.map((i) => (
              <option key={`stock-${i.item_id}`} value={i.item_id}>
                {i.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Qty change (+/-)"
            type="number"
            value={stockDelta}
            onChange={(e) => setStockDelta(e.target.value)}
          />
          <input
            placeholder="Note (optional)"
            value={stockNote}
            onChange={(e) => setStockNote(e.target.value)}
          />
          <button className="btn btn-ghost btn-small" onClick={handleStockAdjust}>
            Apply
          </button>
        </div>
        <div className="stock-actions">
          <button className="btn btn-ghost btn-small" onClick={exportStockLevels}>
            Export Stock
          </button>
          <button
            className="btn btn-ghost btn-small"
            onClick={() => stockImportRef.current?.click()}
          >
            Import Stock
          </button>
          <input
            ref={stockImportRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={importStockLevels}
          />
          {stockNotice ? (
            <span className="section-meta">{stockNotice}</span>
          ) : null}
          {stockError ? (
            <span className="section-meta">{stockError}</span>
          ) : null}
        </div>

        <div className="section-head">
          <h4>Low Stock</h4>
          <div className="section-actions">
            <span className="section-meta">Threshold</span>
            <input
              className="threshold-input"
              type="number"
              min="0"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
            />
          </div>
        </div>
        {lowStockItems.length === 0 ? (
          <div className="section-meta">No low stock items.</div>
        ) : (
          lowStockItems.map((item) => (
            <div className="item-row" key={`low-${item.item_id}`}>
              <div>{item.name}</div>
              <div>
                Stock {item.stock}
              </div>
            </div>
          ))
        )}

        <div className="section-head">
          <h4>Daily Stock In/Out</h4>
          <span className="section-meta">{new Date().toLocaleDateString()}</span>
        </div>
        {dailyStockRows.length === 0 ? (
          <div className="section-meta">No stock movements today.</div>
        ) : (
          <div className="stock-table">
            <div className="stock-row stock-head">
              <div>Item</div>
              <div>In</div>
              <div>Out</div>
              <div>Stock</div>
            </div>
            {dailyStockRows.map((row) => (
              <div className="stock-row" key={`stock-${row.item_id}`}>
                <div>{row.name}</div>
                <div>{row.in || 0}</div>
                <div>{row.out || 0}</div>
                <div>{Number(stockLevels[String(row.item_id)] || 0)}</div>
              </div>
            ))}
          </div>
        )}

        <div className="section-head">
          <h4>Top 10 Selling Today</h4>
        </div>
        {topSellingToday.length === 0 ? (
          <div className="section-meta">No sales today.</div>
        ) : (
          <div className="stock-table">
            <div className="stock-row stock-head">
              <div>Item</div>
              <div>Sold</div>
              <div>Stock</div>
              <div></div>
            </div>
            {topSellingToday.map((row) => (
              <div className="stock-row" key={`top-${row.item_id}`}>
                <div>{row.name}</div>
                <div>{row.out || 0}</div>
                <div>{Number(stockLevels[String(row.item_id)] || 0)}</div>
                <div></div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Cart */}
      {showBilling && (
        <div className="card">
        <h3>Cart</h3>
        {cart.length === 0 && <div>No items in cart.</div>}
        {cart.map((c) => (
          <div className="item-row" key={c.item_id}>
            <div>
              {c.name}
              <div className="cart-qty">
                <button
                  className="btn btn-ghost btn-small btn-touch"
                  onClick={() => handleAdjustQuantity(c.item_id, -1)}
                >
                  -
                </button>
                <span>{c.quantity}</span>
                <button
                  className="btn btn-ghost btn-small btn-touch"
                  onClick={() => handleAdjustQuantity(c.item_id, 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div>
              {INR}
              {formatAmount(Number(c.price || 0) * c.quantity)}
              <button
                className="btn"
                onClick={() => handleRemoveFromCart(c.item_id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <h2>
          Total {INR}
          {formatAmount(cartTotal)}
        </h2>

        <button
          className="btn btn-ghost btn-small"
          onClick={undoLastAdd}
          disabled={!lastCartAction}
        >
          Undo last add
        </button>

        <label className="toggle-row">
          <input
            type="checkbox"
            checked={autoPrintCash}
            onChange={(e) => setAutoPrintPreference(e.target.checked)}
          />
          Auto-print CASH bills
        </label>

        <select
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value)}
        >
          <option value={PAYMENT_MODES.CASH}>Cash</option>
          <option value={PAYMENT_MODES.UDHARI}>Udhari</option>
        </select>

        <br />
        <br />

        <button className="btn" onClick={handleCreateBill}>
          Create Bill
        </button>

        <button
          className="btn"
          style={{ marginLeft: 10 }}
          onClick={handlePrintBill}
          disabled={!lastBill}
        >
          Print Bill
        </button>
        <button
          className="btn btn-ghost btn-small"
          style={{ marginLeft: 10 }}
          onClick={() => {
            if (!lastBill) return;
            const customer =
              customers.find((c) =>
                idEquals(c.customer_id, lastBill.customer_id)
              ) || null;
            const balance = getCustomerBalance(lastBill.customer_id);
            sendSms(
              customer?.phone,
              buildBillMessage(lastBill, customer?.name, balance)
            );
          }}
          disabled={!lastBill}
        >
          Send Bill SMS
        </button>
        <button
          className="btn btn-ghost btn-small"
          style={{ marginLeft: 10 }}
          onClick={() => {
            if (!lastBill || !lastBill.items?.length) {
              alert("No previous bill to repeat");
              return;
            }
            if (cart.length > 0) {
              const confirm = window.confirm(
                "Replace current cart with last bill?"
              );
              if (!confirm) return;
            }
            setCart(
              lastBill.items.map((it) => ({
                ...it,
                price: Number(it.price || 0),
                quantity: Number(it.quantity || 1),
              }))
            );
            if (lastBill.customer_id) {
              setSelectedCustomerId(
                normalizeCustomerId(lastBill.customer_id)
              );
            }
            setPaymentMode(
              lastBill.mode || lastBill.payment_mode || PAYMENT_MODES.CASH
            );
          }}
        >
          Repeat Last Bill
        </button>
      </div>
      )}

      {/* Bill History */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Bill History</h3>
          {pendingBillCount > 0 ? (
            <span className="section-meta">{pendingBillCount} pending</span>
          ) : null}
        </div>
        <div className="filter-row">
          {[
            { key: "all", label: "All" },
            { key: "today", label: "Today" },
            { key: "7d", label: "7D" },
            { key: "30d", label: "Month" },
          ].map((f) => (
            <button
              key={f.key}
              className={`btn btn-ghost btn-small ${
                billFilter === f.key ? "is-active" : ""
              }`}
              onClick={() => setBillFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          placeholder="Search bill number, customer, amount, date"
          value={billSearch}
          onChange={(e) => setBillSearch(e.target.value)}
        />
        {filteredBills.length === 0 && <div>No bills found.</div>}
        {filteredBills.map((b) => {
          const previewSource = savedBillByNumber.get(b.bill_number) || b;
          const hasItems =
            Array.isArray(previewSource.items) &&
            previewSource.items.length > 0;
          const canPreview = apiOnline || hasItems;
          const queueItem = b.pending ? getQueueItemForBill(b) : null;
          return (
            <div key={b.bill_id} className="item-row">
              <div>
                <b>{b.bill_number}</b>
                {b.pending ? renderQueueStatus(queueItem) : null}
                <br />
                {b.customer_name || "Walk-in"}
              </div>
              <div>
                {INR}
                {formatAmount(b.total_amount)}
                <br />
                {new Date(b.created_at).toLocaleDateString()}
              </div>
              <div>
                <button
                  className="btn"
                  onClick={() => openPreview(previewSource)}
                  disabled={!canPreview}
                  title={
                    !canPreview
                      ? "Offline: connect to preview full bill"
                      : ""
                  }
                >
                  Preview
                </button>
                {queueItem?.status === "error" ? (
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => retryQueueItem(queueItem.id)}
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Saved Bills */}
      {showBilling && (
        <div className="card">
        <h3>Saved Bills</h3>
        {savedBills.length === 0 && <div>No saved bills.</div>}
        {savedBills.map((b, i) => (
          <div
            key={`${b.bill_number || "bill"}-${i}`}
            className="item-row"
            style={{ cursor: "pointer" }}
            onClick={() => openPreview(b)}
          >
            <div>
              <b>{b.bill_number}</b>
              <br />
              {INR}
              {formatAmount(b.total_amount)}
            </div>
            <div>{new Date(b.date).toLocaleDateString()}</div>
          </div>
        ))}
      </div>
      )}

      {/* Customer History */}
      {showBilling && (
        <div className="card">
        <div className="section-head">
          <h3>Customer Purchase History</h3>
          {selectedCustomer ? (
            <span className="section-meta">{selectedCustomer.name}</span>
          ) : null}
        </div>
        {!selectedCustomer ? (
          <div>Select a customer to view history.</div>
        ) : customerBills.length === 0 ? (
          <div>No bills found for this customer.</div>
        ) : (
          <>
            <div className="section-meta">
              Bills: {customerBills.length} • Total {INR}
              {formatAmount(customerBillTotal)}
            </div>
            {customerBills.map((b) => (
              <div className="item-row" key={`hist-${b.bill_id || b.bill_number}`}>
                <div>
                  <b>{b.bill_number}</b>
                  <br />
                  {new Date(b.created_at || b.date).toLocaleDateString()}
                </div>
                <div>
                  {INR}
                  {formatAmount(b.total_amount)}
                </div>
                <div>
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => openPreview(b)}
                  >
                    Preview
                  </button>
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => {
                      const balance = getCustomerBalance(b.customer_id);
                      sendSms(
                        selectedCustomer?.phone,
                        buildBillMessage(
                          b,
                          selectedCustomer?.name,
                          balance
                        )
                      );
                    }}
                  >
                    SMS
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      )}

      {/* Backup & Export */}
      {showTools && (
        <div className="card">
        <div className="section-head">
          <h3>Backup & Export</h3>
          <span className="section-meta">
            Stored backups {backups.length}/{MAX_BACKUPS}
          </span>
        </div>
        <div className="backup-actions">
          <button className="btn" onClick={() => createBackup("Manual Backup")}>
            Backup Now
          </button>
          <button className="btn btn-ghost" onClick={exportJson}>
            Export JSON
          </button>
          <button className="btn btn-ghost" onClick={exportCsvBundle}>
            Export CSV
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => downloadBackupSnapshot(latestBackup)}
            disabled={!latestBackup}
          >
            Download Latest
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => importInputRef.current?.click()}
          >
            Import JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={handleImportBackup}
          />
        </div>
        {backupError ? (
          <div className="backup-message error">{backupError}</div>
        ) : null}
        {backupNotice ? (
          <div className="backup-message notice">{backupNotice}</div>
        ) : null}

        {backups.length === 0 ? (
          <div>No backups yet.</div>
        ) : (
          <div className="backup-list">
            {backups.map((backup) => {
              const summary = getBackupSummary(backup);
              return (
                <div className="item-row" key={backup.id}>
                  <div>
                    <b>{backup.label || "Backup"}</b>
                    {backup.is_auto ? (
                      <span className="pill pending">Auto</span>
                    ) : null}
                    <br />
                    {new Date(backup.created_at).toLocaleString()}
                  </div>
                  <div className="backup-meta">
                    <span className="section-meta">
                      C:{summary.customers} I:{summary.items} B:{summary.bills} L:
                      {summary.ledger} Q:{summary.queue}
                    </span>
                    <div className="item-actions">
                      <button
                        className="btn btn-ghost btn-small"
                        onClick={() => setSelectedBackupId(backup.id)}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedBackupId ? (
          (() => {
            const backup = backups.find((b) => b.id === selectedBackupId);
            if (!backup) return null;
            const summary = getBackupSummary(backup);
            const diff = {
              customers: summary.customers - currentSummary.customers,
              items: summary.items - currentSummary.items,
              bills: summary.bills - currentSummary.bills,
              savedBills: summary.savedBills - currentSummary.savedBills,
              ledger: summary.ledger - currentSummary.ledger,
              queue: summary.queue - currentSummary.queue,
            };
            return (
              <div className="backup-preview">
                <div>
                  <b>Preview:</b> {backup.label || "Backup"} •{" "}
                  {new Date(backup.created_at).toLocaleString()}
                </div>
                <div className="section-meta">
                  Customers {summary.customers} • Items {summary.items} • Bills{" "}
                  {summary.bills} • Ledger {summary.ledger} • Queue{" "}
                  {summary.queue}
                </div>
                <div className="diff-grid">
                  <div className="diff-head">Type</div>
                  <div className="diff-head">Current</div>
                  <div className="diff-head">Backup</div>
                  <div className="diff-head">Change</div>
                  {[
                    { key: "customers", label: "Customers" },
                    { key: "items", label: "Items" },
                    { key: "bills", label: "Bills" },
                    { key: "savedBills", label: "Saved Bills" },
                    { key: "ledger", label: "Ledger" },
                    { key: "queue", label: "Queue" },
                  ].map((row) => {
                    const delta = diff[row.key];
                    const className =
                      delta > 0
                        ? "diff-plus"
                        : delta < 0
                        ? "diff-minus"
                        : "diff-neutral";
                    return (
                      <Fragment key={row.key}>
                        <div>{row.label}</div>
                        <div>{currentSummary[row.key]}</div>
                        <div>{summary[row.key]}</div>
                        <div className={className}>
                          {delta > 0 ? `+${delta}` : delta}
                        </div>
                      </Fragment>
                    );
                  })}
                </div>
                <div className="backup-preview-actions">
                  <button className="btn" onClick={() => restoreBackup(backup.id)}>
                    Restore Backup
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={() => setSelectedBackupId("")}
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          })()
        ) : null}
      </div>
      )}

      {/* Daily Ops */}
      {showDashboard && (
        <div className="card">
        <div className="section-head">
          <div>
            <h3>Daily Ops</h3>
            <span className="section-meta">
              {new Date().toLocaleDateString()}
            </span>
          </div>
          <button className="btn btn-ghost btn-small" onClick={closeDay}>
            Close Day
          </button>
        </div>
        <div className="daily-grid">
          <div className="daily-card">
            <div className="metric-label">Bills</div>
            <div className="metric-value">{todaySummary.count}</div>
          </div>
          <div className="daily-card">
            <div className="metric-label">Cash Total</div>
            <div className="metric-value">
              {INR}
              {formatAmount(todaySummary.cashTotal)}
            </div>
          </div>
          <div className="daily-card">
            <div className="metric-label">Udhari Total</div>
            <div className="metric-value">
              {INR}
              {formatAmount(todaySummary.udhariTotal)}
            </div>
          </div>
          <div className="daily-card">
            <div className="metric-label">Total Sales</div>
            <div className="metric-value">
              {INR}
              {formatAmount(todaySummary.total)}
            </div>
          </div>
        </div>
        <div className="daily-actions">
          <button className="btn" onClick={exportDailyReportCsv}>
            Export Daily CSV
          </button>
          <button className="btn btn-ghost" onClick={printDailySummary}>
            Print Summary
          </button>
        </div>
      </div>
      )}

      {/* Reports */}
      {showDashboard && (
        <div className="card">
        <div className="section-head">
          <h3>Reports</h3>
          <span className="section-meta">Exports</span>
        </div>
        <div className="daily-actions">
          <button className="btn btn-ghost" onClick={exportMonthlySalesCsv}>
            Export Monthly Sales
          </button>
          <button className="btn btn-ghost" onClick={exportCustomerLedgerCsv}>
            Export Customer Ledger
          </button>
          <button className="btn btn-ghost" onClick={exportLowStockCsv}>
            Export Low Stock
          </button>
        </div>
      </div>
      )}

      {/* Reliability */}
      {showTools && (
        <div className="card">
        <div className="section-head">
          <h3>Reliability</h3>
          <span className="section-meta">
            Queue errors {queueErrors.length}
          </span>
        </div>

        <div className="daily-actions">
          <button className="btn btn-ghost" onClick={runSelfCheck}>
            Run Self-Check
          </button>
          <button className="btn btn-ghost" onClick={resetLocalCache}>
            Reset Local Cache
          </button>
          {queueErrors.length > 0 ? (
            <button
              className="btn btn-ghost"
              onClick={() =>
                queueErrors.forEach((item) => retryQueueItem(item.id))
              }
            >
              Retry All Errors
            </button>
          ) : null}
        </div>

        {selfCheckResults.length > 0 ? (
          <div className="selfcheck">
            <div className="section-meta">
              Last check:{" "}
              {selfCheckAt ? new Date(selfCheckAt).toLocaleString() : "-"}
            </div>
            {selfCheckResults.map((row, idx) => (
              <div className="selfcheck-row" key={`chk-${idx}`}>
                <span>{row.label}</span>
                <span
                  className={
                    row.status === "ok"
                      ? "pill syncing"
                      : row.status === "warn"
                      ? "pill pending"
                      : "pill error"
                  }
                >
                  {row.status.toUpperCase()}
                </span>
                {row.detail ? (
                  <span className="section-meta">{row.detail}</span>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {queueErrors.length > 0 ? (
          <div className="sync-list">
            {queueErrors.map((item) => (
              <div className="sync-row" key={`err-${item.id}`}>
                <span>
                  {item.type} • {item.attempts || 0} attempts
                </span>
                <div className="sync-row-actions">
                  <span className="section-meta">
                    {item.last_error || "Error"}
                  </span>
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => retryQueueItem(item.id)}
                  >
                    Retry
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="section-meta">No queue errors.</div>
        )}

        <div className="conflict-log">
          <div className="section-meta">Recent conflict log</div>
          {conflictLogs.length === 0 ? (
            <div>No conflicts logged.</div>
          ) : (
            conflictLogs.slice(0, 6).map((log) => (
              <div className="selfcheck-row" key={log.id}>
                <span>{log.message}</span>
                <span className="section-meta">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="conflict-log">
          <div className="section-meta">Recent error log</div>
          {errorLogs.length === 0 ? (
            <div>No errors logged.</div>
          ) : (
            errorLogs.slice(0, 6).map((log) => (
              <div className="selfcheck-row" key={log.id}>
                <span>{log.message}</span>
                <span className="section-meta">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
      )}

      {previewBill && (
        <div
          className="modal-backdrop"
          onClick={() => setPreviewBill(null)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div className="modal-title">Bill Preview</div>
                <div className="modal-sub">
                  {previewBill.bill_number || "-"} • {previewDateLabel}
                </div>
              </div>
              <button
                className="btn"
                onClick={() => setPreviewBill(null)}
              >
                Close
              </button>
            </div>

            <div className="modal-section">
              <div><b>Customer:</b> {previewCustomerName}</div>
              {previewCustomerCode ? (
                <div><b>Customer Code:</b> {previewCustomerCode}</div>
              ) : null}
              <div><b>Mode:</b> {previewMode}</div>
              <div><b>Total:</b> {INR}{formatAmount(previewTotal)}</div>
            </div>

            <div className="modal-section">
              {previewLoading ? (
                <div>Loading bill details...</div>
              ) : previewError ? (
                <div>{previewError}</div>
              ) : previewItems.length === 0 ? (
                <div>Items not available for this bill.</div>
              ) : (
                <div className="preview-table">
                  <div className="preview-row preview-head">
                    <div>Item</div>
                    <div>Qty</div>
                    <div>Amt</div>
                  </div>
                  {previewItems.map((it, idx) => (
                    <div className="preview-row" key={`p-${idx}`}>
                      <div>{it.name}</div>
                      <div>{it.quantity}</div>
                      <div>
                        {INR}
                        {formatAmount(
                          Number(it.price || 0) * Number(it.quantity || 0)
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="btn"
                onClick={() => handlePrintBill(previewBill)}
                disabled={previewLoading || previewItems.length === 0}
              >
                Print
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  const customer =
                    customers.find((c) =>
                      idEquals(c.customer_id, previewBill?.customer_id)
                    ) || null;
                  const balance = getCustomerBalance(previewBill?.customer_id);
                  sendSms(
                    customer?.phone,
                    buildBillMessage(
                      previewBill,
                      customer?.name,
                      balance
                    )
                  );
                }}
                disabled={!previewBill}
              >
                Send SMS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppWithBoundary() {
  return (
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
