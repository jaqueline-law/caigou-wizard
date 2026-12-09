// ==================== 1. 基础常量与配置 ====================
const STORAGE_KEY = 'hdyc_caigou_projects_v1';

// 市局12个部门（不含物流配送中心）
const DEPARTMENTS = [
  '办公室',
  '党建工作科',
  '人事科',
  '专卖监督管理科',
  '安全管理科',
  '政策法规与体制改革科',
  '市场营销中心',
  '企业管理科',
  '规范管理办公室',
  '财务管理科',
  '信息中心',
  '审计派驻办公室'
];

// 采购方式严格七选一
const PURCHASE_METHODS = [
  '公开招标',
  '邀请招标',
  '竞争谈判',
  '询价',
  '询比',
  '单一来源采购',
  '直接采购'
];

const STEP_NAMES = {
  1: '1. 需求提报与立项',
  2: '2. 最高限价与文件审批',
  3: '3. 公告发布与开标评审',
  4: '4. 定标审批与中标通知',
  5: '5. 合同签订与履约验收'
};

// 全量文档路由清单（严格按既定编号顺序）
const DOC_TEMPLATES = [
  // 步骤1
  { step: 1, code: '01', name: '1. 提报采购需求请示', file: '01_demand_request.docx', mode: 'auto', desc: '填充项目名称与部门（承办人/负责人/日期/正文留空）', cond: () => true },
  { step: 1, code: '02', name: '2. 采购项目需求', file: '02_project_demand.docx', mode: 'static', desc: '标准空白模板下载（大段技术商务需求）', cond: () => true },
  { step: 1, code: '03', name: '3. 采购项目计划（≥10万元）', file: '03_project_plan.docx', mode: 'auto', desc: '10万元及以上项目必编计划表', cond: (d) => num(d.budgetAmountWan) >= 10 },
  { step: 1, code: '04', name: '4. 采购项目实施方案（≥100万元）', file: '04_implementation_plan.docx', mode: 'auto', desc: '100万元及以上项目必编实施方案', cond: (d) => num(d.budgetAmountWan) >= 100 },

  // 步骤2
  { step: 2, code: '05', name: '5. 最高限价确认单', file: '05_max_price_confirm.docx', mode: 'auto', desc: '金额按“元”及大写自动换算填充（编制说明留空）', cond: () => true },
  { step: 2, code: '06.1', name: '6.1 询比采购文件模板 v4.0', file: '06_1_inquiry_compare.doc', mode: 'static', desc: '询比方式标准采购文件范本', cond: (d) => d.purchaseMethod === '询比' },
  { step: 2, code: '06.2', name: '6.2 询价采购文件模板 v4.0', file: '06_2_inquiry_quote.doc', mode: 'static', desc: '询价方式标准采购文件范本', cond: (d) => d.purchaseMethod === '询价' },
  { step: 2, code: '06.3', name: '6.3 竞争谈判文件模板 v4.0', file: '06_3_negotiation.doc', mode: 'static', desc: '竞争谈判标准采购文件范本', cond: (d) => d.purchaseMethod === '竞争谈判' },
  { step: 2, code: '06.4', name: '6.4 公开招标文件模板 v4.0', file: '06_4_public_bidding.doc', mode: 'static', desc: '公开招标标准采购文件范本', cond: (d) => d.purchaseMethod === '公开招标' },
  { step: 2, code: '07.1', name: '7.1 采购文件审批表（招标方式）', file: '07_1_doc_approval_bid.docx', mode: 'auto', desc: '公开/邀请招标专用，须附最高限价资料', cond: (d) => ['公开招标', '邀请招标'].includes(d.purchaseMethod) },
  { step: 2, code: '07.2', name: '7.2 采购文件审批表（非招标方式）', file: '07_2_doc_approval_nonbid.docx', mode: 'auto', desc: '非招标方式专用，须附最高限价资料', cond: (d) => !['公开招标', '邀请招标'].includes(d.purchaseMethod) },

  // 步骤3
  { step: 3, code: '08', name: '8. 招标（采购）公告截图', file: '08_announcement_screenshot.docx', mode: 'static', desc: '粘贴中烟/省/国家招投标平台公告截图', cond: () => true },
  { step: 3, code: '10.1', name: '10.1 供应商信誉查询截图', file: '10_1_credit_check.docx', mode: 'static', desc: '粘贴开标当日信用中国及裁判文书网截图', cond: () => true },
  { step: 3, code: '10.2', name: '10.2 项目开标评审全过程资料', file: '10_2_evaluation_records.docx', mode: 'static', desc: '中烟电子招投标系统导出PDF操作指引', cond: () => true },
  { step: 3, code: '11', name: '11. 采购项目实施过程监督记录表', file: '11_supervision_record.docx', mode: 'auto', desc: '填充项目名称、万元金额、代理机构与部门', cond: () => true },
  { step: 3, code: '12', name: '12. 评标（评审）报告审查清单', file: '12_report_review_checklist.docx', mode: 'auto', desc: '填充项目名称、采购方式与评审日期', cond: () => true },
  { step: 3, code: '13', name: '13. 内部评审专家项目评价表', file: '13_expert_evaluation.docx', mode: 'auto', desc: '填充项目名称与采购方式（专家姓名留空手填）', cond: () => true },

  // 步骤4
  { step: 4, code: '14.1', name: '14.1 采购工作领导小组审定事项会签单', file: '14_1_committee_signoff.docx', mode: 'auto', desc: '≥500万或重大复杂项目必填（限价万元/成交元）', cond: (d, p) => num(d.budgetAmountWan) >= 500 || p.isMajorComplex },
  { step: 4, code: '14.2', name: '14.2 中标（成交）供应商确认单', file: '14_2_winner_confirm.docx', mode: 'auto', desc: '带入中标人及万元金额，审批栏留空', cond: () => true },
  { step: 4, code: '15', name: '15. 中标（成交）结果公告截图', file: '15_result_screenshot.docx', mode: 'static', desc: '粘贴结果公示截图（公示期不少于1个工作日）', cond: () => true },
  { step: 4, code: '16', name: '16. 中标（成交）通知书', file: '16_award_notice.docx', mode: 'auto', desc: '填充成交人及“元”与大写金额（落款日期留空）', cond: () => true },

  // 步骤5
  { step: 5, code: '17', name: '17. XX采购合同文本', file: '17_contract_template.docx', mode: 'static', desc: '标准合同范本（通知发出30日内签合同）', cond: () => true },
  { step: 5, code: '17.1', name: '17.1 合同审批表（含合同审查表）', file: '17_1_contract_approval.docx', mode: 'auto', desc: '批复文件复用会议编号，带入限价与成交大写', cond: () => true },
  { step: 5, code: '17.2', name: '17.2 法定代表人授权委托书', file: '17_2_power_of_attorney.docx', mode: 'auto', desc: '自动填入对方供应商名称，其余签字信息留空', cond: () => true },
  { step: 5, code: '18', name: '18. 采购项目验收报告（含分期验收）', file: '18_acceptance_report.docx', mode: 'auto', desc: '填充项目名称、万元金额、部门及供应商', cond: () => true },
  { step: 5, code: '19', name: '19. 供应商项目执行评价评分表', file: '19_supplier_evaluation.docx', mode: 'auto', desc: '4张子表均自动填充项目名称与供应商名称', cond: () => true }
];

// 精简定稿 28 项参数字典（与在线 Excel 工作表2严格一致）
const PARAM_SCHEMA = [
  { group: '一、立项建档公共参数', key: 'projectName', label: '1. 项目名称 {projectName}', type: 'text' },
  { group: '一、立项建档公共参数', key: 'department', label: '2. 发起/实施/采购部门 {department}', type: 'select', options: DEPARTMENTS },
  { group: '一、立项建档公共参数', key: 'handler', label: '3. 经办人/联系人 {handler}', type: 'text' },
  { group: '一、立项建档公共参数', key: 'phone', label: '4. 联系电话 {phone}', type: 'text' },
  { group: '一、立项建档公共参数', key: 'category', label: '5. 所属分类 {category}', type: 'select', options: ['货物类', '服务类', '工程类', '信息项目'] },
  { group: '一、立项建档公共参数', key: 'budgetAmountWan', label: '6. 估算/计划金额（万元） {budgetAmountWan}', type: 'number' },
  { group: '一、立项建档公共参数', key: 'budgetAmountYuan', label: '7. 【自动换算】估算价值（元） {budgetAmountYuan}', type: 'derived' },
  { group: '一、立项建档公共参数', key: 'budgetAmountCN', label: '8. 【自动派生】估算金额大写 {budgetAmountCN}', type: 'derived' },
  { group: '一、立项建档公共参数', key: 'duration', label: '9. 实施期限/采购年限 {duration}', type: 'text' },
  { group: '一、立项建档公共参数', key: 'plannedStartDate', label: '10. 预计启动时间 {plannedStartDate}', type: 'date' },

  { group: '二、限价与采购方式参数', key: 'meetingCode', label: '11. 会议编号 / 批复文件 {meetingCode}', type: 'text' },
  { group: '二、限价与采购方式参数', key: 'orgPublic', label: '12. 组织模式1 {orgPublic}', type: 'select', options: ['公开采购', '非公开采购'] },
  { group: '二、限价与采购方式参数', key: 'orgCentral', label: '13. 组织模式2 {orgCentral}', type: 'select', options: ['集中采购', '分散采购'] },
  { group: '二、限价与采购方式参数', key: 'orgFramework', label: '14. 组织模式3 {orgFramework}', type: 'select', options: ['框架协议采购', '一般采购'] },
  { group: '二、限价与采购方式参数', key: 'orgStrategy', label: '15. 组织模式4 {orgStrategy}', type: 'select', options: ['战略采购', '非战略采购'] },
  { group: '二、限价与采购方式参数', key: 'orgOnline', label: '16. 组织模式5 {orgOnline}', type: 'select', options: ['线上采购', '线下采购'] },
  { group: '二、限价与采购方式参数', key: 'orgMode', label: '17. 【自动组合】采购组织模式 {orgMode}', type: 'derived' },
  { group: '二、限价与采购方式参数', key: 'purchaseMethod', label: '18. 采购方式（七选一） {purchaseMethod}', type: 'select', options: PURCHASE_METHODS },
  { group: '二、限价与采购方式参数', key: 'maxPriceWan', label: '19. 最高限价（万元） {maxPriceWan}', type: 'number' },
  { group: '二、限价与采购方式参数', key: 'maxPriceYuan', label: '20. 【自动换算】最高限价（元） {maxPriceYuan}', type: 'derived' },
  { group: '二、限价与采购方式参数', key: 'maxPriceCN', label: '21. 【自动派生】最高限价大写 {maxPriceCN}', type: 'derived' },
  { group: '二、限价与采购方式参数', key: 'agency', label: '22. 采购代理机构 {agency}', type: 'text' },
  { group: '二、限价与采购方式参数', key: 'evalMethod', label: '23. 评标/评审办法 {evalMethod}', type: 'select', options: ['综合评估法', '经评审的最低投标价法', '其他'] },

  { group: '三、开标评审过程参数', key: 'evalDate', label: '24. 评标（评审）日期 {evalDate}', type: 'date' },

  { group: '四、成交合同与验收参数', key: 'winnerName', label: '25. 中标（成交）供应商 {winnerName}', type: 'text' },
  { group: '四、成交合同与验收参数', key: 'winAmountWan', label: '26. 中标/成交金额（万元） {winAmountWan}', type: 'number' },
  { group: '四、成交合同与验收参数', key: 'winAmountYuan', label: '27. 【自动换算】成交金额（元） {winAmountYuan}', type: 'derived' },
  { group: '四、成交合同与验收参数', key: 'winAmountCN', label: '28. 【自动派生】成交金额大写 {winAmountCN}', type: 'derived' }
];

// ==================== 2. 状态管理与持久化 ====================
let store = {
  activeId: null,
  projects: []
};

function getDefaultProjectData(name = '未命名采购项目') {
  return {
    projectName: name,
    department: '信息中心',
    handler: '',
    phone: '',
    category: '货物类',
    budgetAmountWan: '',
    duration: '',
    plannedStartDate: '',
    meetingCode: '',
    orgPublic: '公开采购',
    orgCentral: '分散采购',
    orgFramework: '一般采购',
    orgStrategy: '非战略采购',
    orgOnline: '线上采购',
    purchaseMethod: '询比',
    maxPriceWan: '',
    agency: '/',
    evalMethod: '综合评估法',
    evalDate: '',
    winnerName: '',
    winAmountWan: ''
  };
}

function createEmptyProject(name = '未命名采购项目') {
  const id = 'proj_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  return {
    id,
    currentStep: 1,
    updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    isMajorComplex: false,
    data: getDefaultProjectData(name)
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        parsed.projects.forEach(p => {
          p.data = Object.assign(getDefaultProjectData(p.data?.projectName || '未命名采购项目'), p.data || {});
          if (p.data.purchaseMethod === '单一来源') p.data.purchaseMethod = '单一来源采购';
          if (!PURCHASE_METHODS.includes(p.data.purchaseMethod)) p.data.purchaseMethod = '询比';
          if (!DEPARTMENTS.includes(p.data.department)) p.data.department = '信息中心';
        });
        store = parsed;
        return;
      }
    }
  } catch (e) {
    console.error('读取本地存档失败:', e);
  }
  const initProj = createEmptyProject('示例采购项目（可修改或新建）');
  store = { activeId: initProj.id, projects: [initProj] };
  saveStore();
}

function saveStore() {
  const proj = getActiveProject();
  if (proj) {
    proj.updatedAt = new Date().toLocaleString('zh-CN', { hour12: false });
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  document.getElementById('totalProjectCount').textContent = store.projects.length;
  document.getElementById('saveTimestamp').textContent = '已自动保存（' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '）';
  renderProjectSwitcher();
}

function getActiveProject() {
  return store.projects.find(p => p.id === store.activeId) || store.projects[0];
}

// ==================== 3. 金额换算、人民币大写与派生字段 ====================
function num(val) {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

function wanToYuanStr(wanVal) {
  if (wanVal === '' || wanVal === null || wanVal === undefined || isNaN(parseFloat(wanVal))) return '';
  const yuan = Math.round(parseFloat(wanVal) * 1000000) / 100;
  return Number.isInteger(yuan) ? String(yuan) : yuan.toFixed(2);
}

function numberToChineseRMB(money) {
  if (money === '' || money === null || money === undefined || isNaN(Number(money))) return '';
  const n = Math.round(Number(money) * 100) / 100;
  if (n === 0) return '零元整';

  const cnNums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const cnIntRadice = ['', '拾', '佰', '仟'];
  const cnIntUnits = ['', '万', '亿', '兆'];
  const cnInteger = '整';
  const cnIntLast = '元';

  const parts = n.toFixed(2).split('.');
  const integerNum = parts[0];
  const decimalNum = parts[1];
  let chineseStr = '';

  if (parseInt(integerNum, 10) > 0) {
    let zeroCount = 0;
    const IntLen = integerNum.length;
    for (let i = 0; i < IntLen; i++) {
      const ch = integerNum.substr(i, 1);
      const p = IntLen - i - 1;
      const q = Math.floor(p / 4);
      const m = p % 4;
      if (ch === '0') {
        zeroCount++;
      } else {
        if (zeroCount > 0) chineseStr += cnNums[0];
        zeroCount = 0;
        chineseStr += cnNums[parseInt(ch, 10)] + cnIntRadice[m];
      }
      if (m === 0 && zeroCount < 4) {
        chineseStr += cnIntUnits[q];
      }
    }
    chineseStr += cnIntLast;
  }

  const jiao = parseInt(decimalNum[0], 10);
  const fen = parseInt(decimalNum[1], 10);
  if (jiao === 0 && fen === 0) {
    chineseStr += cnInteger;
  } else {
    if (jiao > 0) {
      chineseStr += cnNums[jiao] + '角';
    } else if (chineseStr !== '') {
      chineseStr += cnNums[0];
    }
    if (fen > 0) {
      chineseStr += cnNums[fen] + '分';
    }
  }
  return chineseStr;
}

function formatDateCN(isoStr) {
  if (!isoStr) return '';
  const parts = isoStr.split('-');
  if (parts.length !== 3) return isoStr;
  return `${parts[0]}年${parts[1]}月${parts[2]}日`;
}

// 构建 28 项标准占位符 + 勾选框辅助占位符
function buildRenderPayload(proj) {
  const d = proj.data;

  const budgetYuan = wanToYuanStr(d.budgetAmountWan);
  const budgetCN = budgetYuan !== '' ? numberToChineseRMB(budgetYuan) : '';

  const maxYuan = wanToYuanStr(d.maxPriceWan);
  const maxCN = maxYuan !== '' ? numberToChineseRMB(maxYuan) : '';

  const winYuan = wanToYuanStr(d.winAmountWan);
  const winCN = winYuan !== '' ? numberToChineseRMB(winYuan) : '';

  const orgModeCombined = [
    d.orgPublic,
    d.orgCentral,
    d.orgFramework,
    d.orgStrategy,
    d.orgOnline
  ].filter(Boolean).join('、');

  const chk = (cond) => (cond ? '√' : ' ');

  return {
    // 一、立项建档公共参数 (1-10)
    projectName: d.projectName || '',
    department: d.department || '',
    handler: d.handler || '',
    phone: d.phone || '',
    category: d.category || '',
    budgetAmountWan: d.budgetAmountWan !== '' ? String(d.budgetAmountWan) : '',
    budgetAmountYuan: budgetYuan,
    budgetAmountCN: budgetCN,
    duration: d.duration || '',
    plannedStartDate: formatDateCN(d.plannedStartDate),

    // 二、限价与采购方式参数 (11-23)
    meetingCode: d.meetingCode || '',
    orgPublic: d.orgPublic || '',
    orgCentral: d.orgCentral || '',
    orgFramework: d.orgFramework || '',
    orgStrategy: d.orgStrategy || '',
    orgOnline: d.orgOnline || '',
    orgMode: orgModeCombined,
    purchaseMethod: d.purchaseMethod || '',
    maxPriceWan: d.maxPriceWan !== '' ? String(d.maxPriceWan) : '',
    maxPriceYuan: maxYuan,
    maxPriceCN: maxCN,
    agency: d.agency || '',
    evalMethod: d.evalMethod || '',

    // 三、开标评审过程参数 (24)
    evalDate: formatDateCN(d.evalDate),

    // 四、成交合同与验收参数 (25-28)
    winnerName: d.winnerName || '',
    winAmountWan: d.winAmountWan !== '' ? String(d.winAmountWan) : '',
    winAmountYuan: winYuan,
    winAmountCN: winCN,

    // 勾选框辅助占位符（放入 Word 括号内自动打 √）
    cat_goods: chk(d.category === '货物类'),
    cat_project: chk(d.category === '工程类'),
    cat_service: chk(d.category === '服务类'),
    cat_info: chk(d.category === '信息项目'),

    pm_public: chk(d.purchaseMethod === '公开招标'),
    pm_invite: chk(d.purchaseMethod === '邀请招标'),
    pm_negotiation: chk(d.purchaseMethod === '竞争谈判'),
    pm_compare: chk(d.purchaseMethod === '询比'),
    pm_quote: chk(d.purchaseMethod === '询价'),
    pm_single: chk(d.purchaseMethod === '单一来源采购'),
    pm_direct: chk(d.purchaseMethod === '直接采购'),

    em_comp: chk(d.evalMethod === '综合评估法'),
    em_lowest: chk(d.evalMethod === '经评审的最低投标价法'),
    em_other: chk(d.evalMethod === '其他')
  };
}

// ==================== 4. 界面同步与分支路由渲染 ====================
function initUI() {
  const deptSel = document.getElementById('departmentSelect');
  deptSel.innerHTML = DEPARTMENTS.map(dep => `<option value="${dep}">${dep}</option>`).join('');

  document.querySelectorAll('[data-field]').forEach(el => {
    const handlerFn = () => {
      const proj = getActiveProject();
      proj.data[el.dataset.field] = el.value;
      saveStore();
      refreshDynamicViews();
    };
    el.addEventListener('input', handlerFn);
    if (el.tagName === 'SELECT') el.addEventListener('change', handlerFn);
  });

  syncFormFromProject();
}

function syncFormFromProject() {
  const proj = getActiveProject();
  if (!proj) return;

  document.querySelectorAll('[data-field]').forEach(el => {
    const key = el.dataset.field;
    el.value = proj.data[key] !== undefined ? proj.data[key] : '';
  });

  document.getElementById('isMajorComplexCheck').checked = !!proj.isMajorComplex;
  goToStep(proj.currentStep || 1, false);
  refreshDynamicViews();
}

function goToStep(stepNum, persist = true) {
  const proj = getActiveProject();
  if (persist && proj) {
    proj.currentStep = stepNum;
    saveStore();
  }

  document.querySelectorAll('.step-panel').forEach((panel, idx) => {
    panel.style.display = (idx + 1 === stepNum) ? 'block' : 'none';
  });

  document.querySelectorAll('.step-item').forEach(item => {
    const s = Number(item.dataset.step);
    item.classList.remove('active', 'done');
    if (s === stepNum) item.classList.add('active');
    else if (s < stepNum) item.classList.add('done');
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMajorComplex(checked) {
  const proj = getActiveProject();
  proj.isMajorComplex = checked;
  saveStore();
  refreshDynamicViews();
}

function refreshDynamicViews() {
  const proj = getActiveProject();
  const d = proj.data;
  const payload = buildRenderPayload(proj);
  const budget = num(d.budgetAmountWan);

  // 1. 实时金额与组织模式预览
  document.getElementById('hintBudget').textContent =
    payload.budgetAmountYuan ? `换算：${payload.budgetAmountYuan} 元 | 大写：${payload.budgetAmountCN}` : '换算：0 元 | 大写：零元整';
  document.getElementById('hintMaxPrice').textContent =
    payload.maxPriceYuan ? `换算：${payload.maxPriceYuan} 元 | 大写：${payload.maxPriceCN}` : '换算：0 元 | 大写：零元整';
  document.getElementById('hintWinAmount').textContent =
    payload.winAmountYuan ? `换算：${payload.winAmountYuan} 元 | 大写：${payload.winAmountCN}` : '换算：0 元 | 大写：零元整';

  const orgModeEl = document.getElementById('hintOrgMode');
  if (orgModeEl) orgModeEl.textContent = `组合结果：${payload.orgMode}`;

  // 2. 10万以上专属字段显隐
  document.querySelectorAll('.cond-10w').forEach(el => {
    el.style.display = budget >= 10 ? 'block' : 'none';
  });

  // 3. 全局金额与路由预警横幅
  const alerts = [];
  if (budget >= 500 || proj.isMajorComplex) {
    alerts.push(`<div class="alert alert-danger">【重大/≥500万元预警】须经本单位党组会、局长（经理）办公会决定后报省局批复；结果确认前须走《14.1 采购工作领导小组审定事项会签单》集体审定。</div>`);
  } else if (budget >= 100) {
    alerts.push(`<div class="alert alert-warning">【≥100万元提示】须编制《采购项目计划》及《采购项目实施方案》（部门负责人审批、规范办备案），并开展需求调查。</div>`);
  } else if (budget >= 10) {
    alerts.push(`<div class="alert alert-warning">【10万~100万元提示】须编制《采购项目计划》并开展需求调查；须上党组会、局长（经理）办公会及采购工作领导小组会。</div>`);
  } else if (budget > 0) {
    alerts.push(`<div class="alert alert-info">【＜10万元简化流程】无需编制《采购项目计划》和《实施方案》，验收环节可由实施部门自行组织。</div>`);
  }
  document.getElementById('globalAlerts').innerHTML = alerts.join('');

  // 4. 步骤2 限价审核部门分支提示
  const step2Tip = document.getElementById('step2RoutingTip');
  if (['工程类', '信息项目'].includes(d.category)) {
    step2Tip.innerHTML = `<strong>限价审核路由（${d.category}）：</strong>最高限价须送 <b>【审计部门】</b> 直接审核确认，审批表须附最高限价编制说明资料。`;
  } else {
    step2Tip.innerHTML = `<strong>限价审核路由（一般${d.category}）：</strong>最高限价须送 <b>【采购文件审核部门】</b> 确认（复杂重大项目由最高限价确认小组确认）。`;
  }

  // 5. 步骤5 验收小组提示与已带入参数核对摘要
  const step5Tip = document.getElementById('step5AcceptTip');
  if (budget >= 10) {
    step5Tip.innerHTML = `<strong>验收组织规则（≥10万元）：</strong>须由 <b>规范办组织</b> 实施部门 + 使用部门 + 相关职能部门（<b>≥3人单数</b>）组成验收小组；验收后 3 个月内完成档案组卷移交。`;
  } else {
    step5Tip.innerHTML = `<strong>验收组织规则（＜10万元）：</strong>可由 <b>实施部门自行组织验收</b>；验收后 3 个月内完成项目档案组卷，经规范办审核后移交档案管理部门。`;
  }

  const step5Summary = document.getElementById('step5Summary');
  if (step5Summary) {
    step5Summary.innerHTML = `
      <strong>本阶段自动带入的核心参数核对：</strong><br/>
      项目名称：<b>${payload.projectName || '未填'}</b> ｜ 承办部门：<b>${payload.department || '未填'}</b> ｜ 采购方式：<b>${payload.purchaseMethod || '未填'}</b><br/>
      批复文件/会议编号：<b>${payload.meetingCode || '未填'}</b> ｜ 最高限价大写：<b>${payload.maxPriceCN || '未填'}</b><br/>
      成交供应商：<b>${payload.winnerName || '未填'}</b> ｜ 成交金额：<b>${payload.winAmountWan ? payload.winAmountWan + ' 万元（' + payload.winAmountCN + '）' : '未填'}</b>
    `;
  }

  // 6. 渲染各步骤动态文档下载卡片
  for (let s = 1; s <= 5; s++) {
    const container = document.getElementById(`docs-step-${s}`);
    const matchedDocs = DOC_TEMPLATES.filter(doc => doc.step === s && doc.cond(d, proj));
    container.innerHTML = matchedDocs.map(doc => {
      const isAuto = doc.mode === 'auto';
      return `
        <div class="doc-item">
          <div class="doc-item-top">
            <div class="doc-title">${doc.name}</div>
            <div class="doc-meta">
              <span class="doc-tag ${isAuto ? 'tag-auto' : 'tag-static'}">${isAuto ? '参数自动填充' : '空白模板下载'}</span>
              <span>${doc.desc}</span>
            </div>
          </div>
          <button type="button" class="btn ${isAuto ? 'btn-primary' : 'btn-outline'} btn-sm"
            onclick="downloadTemplate('${doc.file}', '${doc.name}', '${doc.mode}')">
            ${isAuto ? '生成并下载 Word' : '下载空白模板'}
          </button>
        </div>
      `;
    }).join('');
  }
}

// ==================== 5. Word 模板读取、填充与下载 ====================
async function downloadTemplate(fileName, docLabel, mode) {
  const proj = getActiveProject();
  const payload = buildRenderPayload(proj);
  const safeProjName = (payload.projectName || '未命名项目').replace(/[\\/:*?"<>|]/g, '_');

  try {
    const response = await fetch(`./templates/${fileName}`);
    if (!response.ok) {
      throw new Error(`找不到模板文件 templates/${fileName}（HTTP ${response.status}），请确认该文件已放入 templates 文件夹。`);
    }
    const arrayBuffer = await response.arrayBuffer();

    if (mode === 'static') {
      const blob = new Blob([arrayBuffer]);
      saveAs(blob, `${safeProjName}-${fileName}`);
      return;
    }

    const zip = new PizZip(arrayBuffer);
    const doc = new window.docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      nullGetter: () => ''
    });

    doc.render(payload);

    const outBlob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    saveAs(outBlob, `${safeProjName}-${docLabel}.docx`);
  } catch (err) {
    console.error('文档生成异常:', err);
    alert(`生成【${docLabel}】失败：\n${err.message}\n\n提示：如果是模板占位符语法报错，请按 F12 查看 Console 详情。`);
  }
}

// ==================== 6. 多项目管理与底部设置面板 ====================
function renderProjectSwitcher() {
  const sel = document.getElementById('projectSwitcher');
  sel.innerHTML = store.projects.map(p => {
    const title = p.data.projectName || '未命名项目';
    const budgetStr = p.data.budgetAmountWan ? `（${p.data.budgetAmountWan}万）` : '';
    return `<option value="${p.id}" ${p.id === store.activeId ? 'selected' : ''}>${title}${budgetStr}</option>`;
  }).join('');
}

function switchProject(projectId) {
  store.activeId = projectId;
  saveStore();
  syncFormFromProject();
  if (document.getElementById('settingsModal').style.display === 'flex') {
    renderSettingsContent();
  }
}

function createNewProjectPrompt() {
  const name = prompt('请输入新采购项目的名称：', '2026年XX采购项目');
  if (name === null) return;
  const proj = createEmptyProject(name.trim() || '未命名采购项目');
  store.projects.unshift(proj);
  store.activeId = proj.id;
  saveStore();
  syncFormFromProject();
  if (document.getElementById('settingsModal').style.display === 'flex') {
    renderSettingsContent();
  }
}

function deleteProject(projectId) {
  if (store.projects.length <= 1) {
    alert('至少需要保留 1 个项目，无法删除最后一个项目。');
    return;
  }
  const target = store.projects.find(p => p.id === projectId);
  if (!confirm(`确定要删除项目【${target?.data?.projectName || '未命名'}】吗？删除后本地数据不可恢复。`)) {
    return;
  }
  store.projects = store.projects.filter(p => p.id !== projectId);
  if (store.activeId === projectId) {
    store.activeId = store.projects[0].id;
  }
  saveStore();
  syncFormFromProject();
  renderSettingsContent();
}

function openSettingsModal(defaultTab = 'projects') {
  document.getElementById('settingsModal').style.display = 'flex';
  switchModalTab(defaultTab);
}

function closeSettingsModal() {
  document.getElementById('settingsModal').style.display = 'none';
  syncFormFromProject();
}

function closeModalOnBackdrop(e) {
  if (e.target.id === 'settingsModal') closeSettingsModal();
}

function switchModalTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.style.display = pane.id === `tab-${tabName}` ? 'block' : 'none';
  });
  renderSettingsContent();
}

function renderSettingsContent() {
  const activeProj = getActiveProject();

  // Tab 1: 多项目卡片列表
  const listEl = document.getElementById('projectListContainer');
  listEl.innerHTML = store.projects.map(p => {
    const isCur = p.id === store.activeId;
    return `
      <div class="proj-card ${isCur ? 'current' : ''}">
        <div class="proj-card-info">
          <h4>${p.data.projectName || '未命名项目'} ${isCur ? '<span class="badge">当前正在办理</span>' : ''}</h4>
          <p>部门：${p.data.department || '-'} | 金额：${p.data.budgetAmountWan || '0'} 万元 | 当前进度：<b>${STEP_NAMES[p.currentStep || 1]}</b> | 更新：${p.updatedAt}</p>
        </div>
        <div class="proj-card-btns">
          ${!isCur ? `<button type="button" class="btn btn-primary btn-sm" onclick="switchProject('${p.id}')">切换至此项目</button>` : ''}
          <button type="button" class="btn btn-danger btn-sm" onclick="deleteProject('${p.id}')">删除</button>
        </div>
      </div>
    `;
  }).join('');

  // Tab 2: 关键节点进度跳转
  const msEl = document.getElementById('milestoneGrid');
  const msDesc = {
    1: '填报立项请示、采购需求、项目计划（≥10万）及实施方案（≥100万）',
    2: '编制最高限价确认单、下载采购文件范本、报批采购文件审批表',
    3: '发布采购公告、记录开标监督表、审查评审报告及评价内部专家',
    4: '重大项目会签单、中标供应商确认单、结果公示及发中标通知书',
    5: '办理合同审批与授权委托、组织履约验收报告及供应商执行评价'
  };
  msEl.innerHTML = [1, 2, 3, 4, 5].map(s => `
    <div class="ms-card ${activeProj.currentStep === s ? 'active' : ''}" onclick="jumpToMilestone(${s})">
      <h4>${STEP_NAMES[s]}</h4>
      <p>${msDesc[s]}</p>
    </div>
  `).join('');

  // Tab 3: 全量28项参数集中修改面板
  const paramsEl = document.getElementById('allParamsContainer');
  const payload = buildRenderPayload(activeProj);
  let html = '';
  let lastGroup = '';

  PARAM_SCHEMA.forEach(item => {
    if (item.group !== lastGroup) {
      if (lastGroup !== '') html += `</div>`;
      html += `<div class="param-section-title">${item.group}</div><div class="form-grid">`;
      lastGroup = item.group;
    }

    if (item.type === 'derived') {
      html += `
        <div class="form-group">
          <label>${item.label}</label>
          <input type="text" readonly data-derived="${item.key}" value="${payload[item.key] || ''}" />
        </div>
      `;
    } else if (item.type === 'select') {
      const opts = item.options.map(opt => `<option value="${opt}" ${activeProj.data[item.key] === opt ? 'selected' : ''}>${opt}</option>`).join('');
      html += `
        <div class="form-group">
          <label>${item.label}</label>
          <select onchange="updateParamFromSettings('${item.key}', this.value)">${opts}</select>
        </div>
      `;
    } else {
      const stepAttr = item.type === 'number' ? 'step="0.01"' : '';
      html += `
        <div class="form-group">
          <label>${item.label}</label>
          <input type="${item.type}" ${stepAttr} value="${activeProj.data[item.key] || ''}"
            oninput="updateParamFromSettings('${item.key}', this.value)" />
        </div>
      `;
    }
  });
  html += `</div>`;
  paramsEl.innerHTML = html;
}

function jumpToMilestone(stepNum) {
  goToStep(stepNum, true);
  closeSettingsModal();
}

function updateParamFromSettings(key, value) {
  const proj = getActiveProject();
  proj.data[key] = value;
  saveStore();
  // 局部更新派生只读框，不重绘DOM，避免输入框丢失焦点
  const payload = buildRenderPayload(proj);
  document.querySelectorAll('#allParamsContainer [data-derived]').forEach(el => {
    el.value = payload[el.dataset.derived] || '';
  });
}

// 导出/导入 JSON 存档
function exportCurrentProjectJSON() {
  const proj = getActiveProject();
  const safeName = (proj.data.projectName || '采购项目存档').replace(/[\\/:*?"<>|]/g, '_');
  const blob = new Blob([JSON.stringify(proj, null, 2)], { type: 'application/json;charset=utf-8' });
  saveAs(blob, `${safeName}_存档.json`);
}

function importProjectJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported || !imported.data) throw new Error('无效的项目存档格式');
      imported.id = 'proj_' + Date.now();
      imported.data = Object.assign(getDefaultProjectData(imported.data.projectName), imported.data);
      imported.data.projectName = (imported.data.projectName || '导入项目') + '（导入）';
      store.projects.unshift(imported);
      store.activeId = imported.id;
      saveStore();
      syncFormFromProject();
      renderSettingsContent();
      alert('项目存档导入成功！');
    } catch (err) {
      alert('导入失败：' + err.message);
    }
    event.target.value = '';
  };
  reader.readAsText(file);
}

// 启动初始化
loadStore();
initUI();