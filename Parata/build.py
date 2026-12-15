import pathlib
P = {
 "index": ("PARATA — Formations en ligne aux métiers du numérique", "Formations aux métiers du numérique à Madagascar : marketing digital, gestion de page Facebook, community management. Découvrez chaque formation avant de vous inscrire.", False),
 "formation": ("Formation — PARATA", "Présentation d'une formation PARATA : objectifs, compétences, programme et exemple concret.", False),
 "commande": ("Commande — PARATA", "Finaliser une commande PARATA.", True),
 "compte": ("Connexion — PARATA", "Connexion et création de compte PARATA.", True),
 "espace": ("Mon espace — PARATA", "Vos formations, commandes et messages.", True),
 "admin": ("Administration — PARATA", "Administration PARATA.", True),
 "actualites": ("Actualités — PARATA", "Actualités et conseils de PARATA.", False),
 "article": ("Actualité — PARATA", "Actualité PARATA.", False),
 "univers": ("Les univers — PARATA", "Découvrez les différents espaces de la plateforme PARATA.", False),
 "community": ("PARATA COMMUNITY — Espace des membres", "Échangez, partagez vos connaissances et collaborez avec les membres de PARATA.", True),
 "career": ("PARATA CAREER — Emploi et opportunités", "Consultez des offres d’emploi, de stage et de missions freelance à Madagascar. Candidatez ou publiez une offre de recrutement.", False),
}
# Scripts supplémentaires chargés avant le script de la page.
EXTRA = {"index": ["presentations"], "formation": ["presentations"]}
head = pathlib.Path("_head.tpl").read_text(); foot = pathlib.Path("_foot.tpl").read_text()
for name,(t,d,noindex) in P.items():
    h = head.replace("__TITLE__", t).replace("__DESC__", d).replace("__ROBOTS__", '<meta name="robots" content="noindex, nofollow">\n' if noindex else "")
    body = pathlib.Path(f"_src/{name}.body").read_text()
    pathlib.Path(f"{name}.html").write_text(h + body + foot.replace("__EXTRA__", "".join(f'<script src="js/{x}.js"></script>\n' for x in EXTRA.get(name, []))).replace("__JS__", name))
print("built", len(P))
