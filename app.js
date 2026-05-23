/* ══════════════════════════════════════
   CONFÉRENCE DE PENTECÔTE 2026
   Script principal
   ══════════════════════════════════════ */

/* ── BASE DE DONNÉES EN MÉMOIRE ── */
var DB = [];
var adminConnecte = false;
var ADMIN_PW = 'Pentecote2026';

function chargerDB() {
  try {
    var s = localStorage.getItem('conf_pentecote_2026');
    if (s) DB = JSON.parse(s);
  } catch (e) { DB = []; }
}

function sauvegarderDB() {
  try { localStorage.setItem('conf_pentecote_2026', JSON.stringify(DB)); } catch (e) {}
}

chargerDB();

/* ── NAVIGATION ENTRE VUES ── */
function afficherVue(id) {
  document.getElementById('vue-inscription').classList.remove('active');
  document.getElementById('vue-login').classList.remove('active');
  document.getElementById('vue-admin').classList.remove('active');
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

document.getElementById('btnAllerAdmin').addEventListener('click', function () {
  if (adminConnecte) {
    rafraichirAdmin();
    afficherVue('vue-admin');
  } else {
    document.getElementById('adminPw').value = '';
    document.getElementById('loginError').style.display = 'none';
    afficherVue('vue-login');
  }
});

document.getElementById('btnBackLogin').addEventListener('click', function () {
  afficherVue('vue-inscription');
});

document.getElementById('btnBackAdmin').addEventListener('click', function () {
  afficherVue('vue-inscription');
});

/* ── AUTHENTIFICATION ── */
document.getElementById('btnTogglePw').addEventListener('click', function () {
  var inp = document.getElementById('adminPw');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

document.getElementById('adminPw').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') doLogin();
});

document.getElementById('btnLogin').addEventListener('click', doLogin);

function doLogin() {
  var val = document.getElementById('adminPw').value;
  if (val === ADMIN_PW) {
    adminConnecte = true;
    document.getElementById('loginError').style.display = 'none';
    rafraichirAdmin();
    afficherVue('vue-admin');
  } else {
    document.getElementById('loginError').style.display = 'block';
    document.getElementById('adminPw').value = '';
    document.getElementById('adminPw').focus();
  }
}

document.getElementById('btnLogout').addEventListener('click', function () {
  adminConnecte = false;
  afficherVue('vue-inscription');
});

/* ── FORMULAIRE D'INSCRIPTION ── */
document.getElementById('f-ddn').setAttribute('max', new Date().toISOString().split('T')[0]);

document.getElementById('btnInscrire').addEventListener('click', function () {
  var nom      = document.getElementById('f-nom').value.trim();
  var prenoms  = document.getElementById('f-prenoms').value.trim();
  var ddn      = document.getElementById('f-ddn').value;
  var genreEl  = document.querySelector('input[name="f-genre"]:checked');
  var classe   = document.getElementById('f-classe').value;
  var classeED = document.getElementById('f-classeED').value;

  document.getElementById('alertSuccess').style.display = 'none';
  document.getElementById('alertError').style.display   = 'none';

  if (!nom || !prenoms || !ddn || !genreEl || !classe || !classeED) {
    document.getElementById('alertError').style.display = 'block';
    return;
  }

  var entry = {
    id:        Date.now() + Math.floor(Math.random() * 1000),
    nom:       nom,
    prenoms:   prenoms,
    ddn:       ddn,
    genre:     genreEl.value,
    classe:    classe,
    classeED:  classeED,
    inscritLe: new Date().toLocaleDateString('fr-FR')
  };

  DB.push(entry);
  sauvegarderDB();

  /* Réinitialiser le formulaire */
  document.getElementById('f-nom').value      = '';
  document.getElementById('f-prenoms').value  = '';
  document.getElementById('f-ddn').value      = '';
  document.querySelectorAll('input[name="f-genre"]').forEach(function (r) { r.checked = false; });
  document.getElementById('f-classe').value   = '';
  document.getElementById('f-classeED').value = '';

  document.getElementById('alertSuccess').style.display = 'block';
  window.scrollTo(0, 0);
});

/* ── DASHBOARD ADMIN ── */
function rafraichirAdmin() {
  renderStats();
  renderTable();
}

function renderStats() {
  var m = 0, f = 0;
  for (var i = 0; i < DB.length; i++) {
    if (DB[i].genre === 'Masculin') m++;
    else f++;
  }
  document.getElementById('statsRow').innerHTML =
    '<div class="stat-box"><div class="stat-num">' + DB.length + '</div><div class="stat-lbl">Total inscrits</div></div>' +
    '<div class="stat-box"><div class="stat-num" style="color:#1565c0">' + m + '</div><div class="stat-lbl">Masculin</div></div>' +
    '<div class="stat-box"><div class="stat-num" style="color:#880e4f">' + f + '</div><div class="stat-lbl">Féminin</div></div>';
}

function renderTable() {
  var q = (document.getElementById('searchInput').value || '').toLowerCase();
  var filtered = DB.filter(function (r) {
    return (r.nom + r.prenoms + r.classe + r.classeED + r.genre).toLowerCase().indexOf(q) !== -1;
  });

  var tbody = document.getElementById('tableBody');
  var empty = document.getElementById('emptyState');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  var html = '';
  for (var i = 0; i < filtered.length; i++) {
    var r = filtered[i];
    var dateNaiss = '';
    if (r.ddn) {
      try { dateNaiss = new Date(r.ddn + 'T00:00:00').toLocaleDateString('fr-FR'); }
      catch (e) { dateNaiss = r.ddn; }
    }
    var badgeClass = r.genre === 'Masculin' ? 'badge-m' : 'badge-f';
    html +=
      '<tr>' +
      '<td style="color:var(--text-muted);font-size:12px">' + (i + 1) + '</td>' +
      '<td><strong>' + r.nom + '</strong></td>' +
      '<td>' + r.prenoms + '</td>' +
      '<td>' + dateNaiss + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + r.genre + '</span></td>' +
      '<td>' + r.classe + '</td>' +
      '<td>' + r.classeED + '</td>' +
      '<td style="font-size:12px;color:var(--text-muted)">' + r.inscritLe + '</td>' +
      '<td><button class="btn-del" data-id="' + r.id + '">✕ Suppr.</button></td>' +
      '</tr>';
  }
  tbody.innerHTML = html;

  /* Attacher les événements sur les boutons supprimer après injection HTML */
  var btns = tbody.querySelectorAll('.btn-del');
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener('click', function () {
      var id = parseInt(this.getAttribute('data-id'));
      demanderSupprimer(id);
    });
  }
}

document.getElementById('searchInput').addEventListener('input', renderTable);

/* ── MODALE DE CONFIRMATION ── */
var actionEnAttente = null;

function ouvrirModale(emoji, titre, texte, labelConfirm, action) {
  document.getElementById('modalEmoji').textContent   = emoji;
  document.getElementById('modalTitre').textContent   = titre;
  document.getElementById('modalTexte').textContent   = texte;
  document.getElementById('btnConfirmer').textContent = labelConfirm;
  actionEnAttente = action;
  document.getElementById('modalBg').classList.add('open');
}

function fermerModale() {
  document.getElementById('modalBg').classList.remove('open');
  actionEnAttente = null;
}

document.getElementById('btnAnnuler').addEventListener('click', fermerModale);

document.getElementById('btnConfirmer').addEventListener('click', function () {
  var action = actionEnAttente;
  fermerModale();
  if (typeof action === 'function') action();
});

document.getElementById('modalBg').addEventListener('click', function (e) {
  if (e.target === this) fermerModale();
});

function demanderSupprimer(id) {
  ouvrirModale(
    '🗑️',
    "Supprimer l'inscription ?",
    'Cette action est définitive et ne peut pas être annulée.',
    'Supprimer',
    function () {
      var newDB = [];
      for (var i = 0; i < DB.length; i++) {
        if (DB[i].id !== id) newDB.push(DB[i]);
      }
      DB = newDB;
      sauvegarderDB();
      rafraichirAdmin();
    }
  );
}

document.getElementById('btnClearAll').addEventListener('click', function () {
  ouvrirModale(
    '⚠️',
    'Tout effacer ?',
    'Toutes les inscriptions seront supprimées définitivement. Cette action est irréversible.',
    'Tout effacer',
    function () {
      DB = [];
      sauvegarderDB();
      rafraichirAdmin();
    }
  );
});

/* ── EXPORT PDF ── */
document.getElementById('btnPDF').addEventListener('click', function () {
  if (DB.length === 0) { alert('Aucune inscription à exporter.'); return; }

  var jsPDF = window.jspdf.jsPDF;
  var doc   = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  var W     = doc.internal.pageSize.getWidth();

  /* En-tête verte */
  doc.setFillColor(76, 175, 80);
  doc.rect(0, 0, W, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18); doc.setFont('helvetica', 'bold');
  doc.text('Conférence de Pentecôte 2026', 14, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text('Église Abobo Anonkoua 3  |  Lundi 25 mai 2026 — 08h à 16h', 14, 20);
  doc.text('Exporté le ' + new Date().toLocaleDateString('fr-FR'), W - 14, 20, { align: 'right' });

  /* Bande jaune */
  doc.setFillColor(253, 216, 53);
  doc.rect(0, 28, W, 4, 'F');

  /* Tableau */
  var rows = [];
  for (var i = 0; i < DB.length; i++) {
    var r  = DB[i];
    var dn = '';
    try { dn = r.ddn ? new Date(r.ddn + 'T00:00:00').toLocaleDateString('fr-FR') : ''; } catch (e) {}
    rows.push([i + 1, r.nom, r.prenoms, dn, r.genre, r.classe, r.classeED, r.inscritLe]);
  }

  doc.autoTable({
    startY: 38,
    head: [['#', 'Nom', 'Prénoms', 'Date naiss.', 'Genre', 'Classe', 'Classe ED', 'Inscrit le']],
    body: rows,
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 4 },
    headStyles: { fillColor: [56, 142, 60], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [232, 245, 233] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      3: { cellWidth: 28 },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 28 },
      7: { cellWidth: 24 }
    },
    margin: { left: 10, right: 10 }
  });

  /* Pied de page */
  var y = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(9); doc.setTextColor(100);
  var m = 0, f = 0;
  for (var i = 0; i < DB.length; i++) {
    if (DB[i].genre === 'Masculin') m++; else f++;
  }
  doc.text('Total : ' + DB.length + '  |  Masculin : ' + m + '  |  Féminin : ' + f, 14, y);

  doc.save('inscrits_pentecote_2026_' + new Date().toISOString().slice(0, 10) + '.pdf');
});
