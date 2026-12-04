import pathlib
P = {
 "index": ("PARATA — Formations en ligne aux métiers du numérique", "Formations aux métiers du numérique à Madagascar : marketing digital, gestion de page Facebook, community management. Paiement par mobile money.", False),
 "formation": ("Formation — PARATA", "Détail d'une formation PARATA et de ses trois niveaux.", False),
 "commande": ("Commande — PARATA", "Finaliser une commande PARATA.", True),
 "compte": ("Connexion — PARATA", "Connexion et création de compte PARATA.", True),
 "espace": ("Mon espace — PARATA", "Vos formations, commandes et messages.", True),
 "admin": ("Administration — PARATA", "Administration PARATA.", True),
 "actualites": ("Actualités — PARATA", "Actualités et conseils de PARATA.", False),
 "article": ("Actualité — PARATA", "Actualité PARATA.", False),
}
head = pathlib.Path("_head.tpl").read_text(); foot = pathlib.Path("_foot.tpl").read_text()
for name,(t,d,noindex) in P.items():
    h = head.replace("__TITLE__", t).replace("__DESC__", d).replace("__ROBOTS__", '<meta name="robots" content="noindex, nofollow">\n' if noindex else "")
    body = pathlib.Path(f"_src/{name}.body").read_text()
    pathlib.Path(f"{name}.html").write_text(h + body + foot.replace("__JS__", name))
print("built", len(P))
