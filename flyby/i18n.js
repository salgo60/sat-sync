// SAT FlyBy v1.6.0 — local UI translations, no external translation service.
// English keys are the existing source strings; Swedish stays in T() call sites.
// Values below use this order: de, fr, fi, no (Bokmål), nl, zh (Simplified).
const FLYBY_VERSION='1.8.10'
const RELEASE_NOTES='https://github.com/salgo60/Stockholm_Archipelago_Trail/issues/535'
const LANGS={en:{name:'English',locale:'en-GB',wiki:'en'},sv:{name:'Svenska',locale:'sv-SE',wiki:'sv'},de:{name:'Deutsch',locale:'de-DE',wiki:'de'},fr:{name:'Français',locale:'fr-FR',wiki:'fr'},fi:{name:'Suomi',locale:'fi-FI',wiki:'fi'},no:{name:'Norsk bokmål',locale:'nb-NO',wiki:'no'},nl:{name:'Nederlands',locale:'nl-NL',wiki:'nl'},zh:{name:'简体中文',locale:'zh-CN',wiki:'zh'}}
const LOCALE_COLUMNS=['de','fr','fi','no','nl','zh']
const LANG_TEXT={
"Swimming spots":["Badeplätze","Lieux de baignade","Uimapaikat","Badeplasser","Zwemplekken","游泳地点"],
"About":["Über","À propos","Tietoja","Om","Over","关于"],
"About · Data & sources":["Über · Daten und Quellen","À propos · Données et sources","Tietoja · Data ja lähteet","Om · Data og kilder","Over · Data en bronnen","关于 · 数据与来源"],
"Waiting shelter":["Wartehäuschen","Abri d’attente","Odotuskatos","Venteskur","Wachthuisje","候船亭"],
"Unnamed waiting shelter":["Unbenanntes Wartehäuschen","Abri d’attente sans nom","Nimetön odotuskatos","Venteskur uten navn","Naamloos wachthuisje","无名候船亭"],
"Historical images":["Historische Bilder","Photos historiques","Historialliset kuvat","Historiske bilder","Historische beelden","历史照片"],
"Browse all images":["Alle Bilder ansehen","Voir toutes les images","Selaa kaikkia kuvia","Vis alle bilder","Alle beelden bekijken","查看所有照片"],
"Search historical images":["Historische Bilder suchen","Rechercher des photos historiques","Hae historiallisia kuvia","Søk i historiske bilder","Zoek historische beelden","搜索历史照片"],
"Not saved. Try again.":["Nicht gespeichert. Erneut versuchen.","Non enregistré. Réessayez.","Ei tallennettu. Yritä uudelleen.","Ikke lagret. Prøv igjen.","Niet opgeslagen. Probeer opnieuw.","未保存，请重试。"],
"Saved entries could not be read.":["Gespeicherte Einträge konnten nicht gelesen werden.","Impossible de lire les contributions enregistrées.","Tallennettuja tietoja ei voitu lukea.","Lagrede bidrag kunne ikke leses.","Opgeslagen bijdragen konden niet worden gelezen.","无法读取已保存的记录。"],
"Your unsaved entry is still in this tab.":["Der ungespeicherte Eintrag bleibt in diesem Tab.","Votre contribution non enregistrée reste dans cet onglet.","Tallentamaton merkintä on yhä tässä välilehdessä.","Det ulagrede bidraget er fortsatt i denne fanen.","Je niet-opgeslagen bijdrage staat nog in dit tabblad.","未保存的记录仍保留在此标签页。"],
"Download unsaved entry":["Ungespeicherten Eintrag herunterladen","Télécharger la contribution non enregistrée","Lataa tallentamaton merkintä","Last ned ulagret bidrag","Niet-opgeslagen bijdrage downloaden","下载未保存的记录"],
"Comments and ratings":["Kommentare und Bewertungen","Commentaires et notes","Kommentit ja arviot","Kommentarer og vurderinger","Reacties en beoordelingen","评论和评分"],
"No comments or ratings for this place yet.":["Noch keine Kommentare oder Bewertungen für diesen Ort.","Aucun commentaire ni note pour ce lieu.","Ei vielä kommentteja tai arvioita tästä paikasta.","Ingen kommentarer eller vurderinger for dette stedet ennå.","Nog geen reacties of beoordelingen voor deze plaats.","此地点暂无评论或评分。"],
"Newest first · creation or rating update. Only this browser and opened shared links.":["Neueste zuerst · erstellt oder Bewertung aktualisiert. Nur dieser Browser und geöffnete Freigabelinks.","Les plus récents · création ou mise à jour de la note. Ce navigateur et liens partagés ouverts uniquement.","Uusimmat ensin · luonti tai arviointipäivitys. Vain tämä selain ja avatut jaetut linkit.","Nyeste først · opprettet eller vurdering oppdatert. Bare denne nettleseren og åpne delte lenker.","Nieuwste eerst · aangemaakt of beoordeling bijgewerkt. Alleen deze browser en geopende gedeelde links.","最新优先 · 创建或评分更新。仅此浏览器及已打开的分享链接。"],
"Add a comment or rating":["Kommentar oder Bewertung hinzufügen","Ajoutez un commentaire ou une note","Lisää kommentti tai arvio","Legg til en kommentar eller vurdering","Voeg een reactie of beoordeling toe","添加评论或评分"],
"Discard draft":["Entwurf verwerfen","Abandonner le brouillon","Hylkää luonnos","Forkast utkast","Concept verwijderen","丢弃草稿"],

"Reverse":["Rückwärts","Arrière","Taaksepäin","Bakover","Achteruit","反向"],
"Forward":["Vorwärts","Avant","Eteenpäin","Forover","Vooruit","正向"],
"Reverse walking direction":["Wanderrichtung umkehren","Inverser le sens de marche","Vaihda kulkusuunta","Snu vandreretningen","Wandelrichting omkeren","反转徒步方向"],
"Follow me":["Mir folgen","Me suivre","Seuraa minua","Følg meg","Volg mij","跟随我"],
"Stop GPS":["GPS stoppen","Arrêter le GPS","Pysäytä GPS","Stopp GPS","GPS stoppen","停止 GPS"],
"Location permission denied":["Standortzugriff verweigert","Accès à la position refusé","Sijaintilupa evätty","Posisjonstilgang avslått","Locatietoegang geweigerd","位置权限被拒绝"],
"Location unavailable":["Standort nicht verfügbar","Position indisponible","Sijainti ei ole saatavilla","Posisjon ikke tilgjengelig","Locatie niet beschikbaar","位置不可用"],
"Finding your position…":["Standort wird ermittelt…","Recherche de votre position…","Etsitään sijaintiasi…","Finner posisjonen din…","Je locatie wordt gezocht…","正在查找你的位置…"],
"GPS – tap target to follow":["GPS – Zielsymbol zum Folgen antippen","GPS – toucher la cible pour suivre","GPS – seuraa napauttamalla tähtäintä","GPS – trykk på målet for å følge","GPS – tik op het doel om te volgen","GPS – 点按目标以跟随"],
"Next segment":["Nächster Abschnitt","Segment suivant","Seuraava osuus","Neste segment","Volgend segment","下一路段"],
"Previous segment":["Vorheriger Abschnitt","Segment précédent","Edellinen osuus","Forrige segment","Vorig segment","上一路段"],
"All POI":["Alle POI","Tous les POI","Kaikki POI","Alle POI","Alle POI","所有兴趣点"],
"Follow on map":["Auf Karte folgen","Suivre sur la carte","Seuraa kartalla","Følg på kartet","Volgen op kaart","在地图上跟随"],
"Camera position":["Kameraposition","Position de la caméra","Kameran sijainti","Kameraposisjon","Camerapositie","相机位置"],
"Start synchronized viewer":["Synchronisierte Ansicht starten","Ouvrir la visionneuse synchronisée","Avaa synkronoitu katselin","Start synkronisert visning","Gesynchroniseerde viewer starten","启动同步查看器"],
"Stop synchronized viewer":["Synchronisierte Ansicht schließen","Fermer la visionneuse synchronisée","Sulje synkronoitu katselin","Stopp synkronisert visning","Gesynchroniseerde viewer sluiten","停止同步查看器"],
"Center map on camera":["Karte auf Kamera zentrieren","Centrer la carte sur la caméra","Keskitä kartta kameraan","Sentrer kartet på kameraet","Kaart op camera centreren","将地图居中到相机"],
"Camera position unavailable":["Kameraposition fehlt","Position de la caméra indisponible","Kameran sijainti puuttuu","Kameraposisjon mangler","Camerapositie niet beschikbaar","相机位置不可用"],
"Loading MapillaryJS…":["MapillaryJS wird geladen…","Chargement de MapillaryJS…","Ladataan MapillaryJS…","Laster MapillaryJS…","MapillaryJS laden…","正在加载 MapillaryJS…"],
"Could not open synchronized viewer. Check the client token and network.":["Synchronisierte Ansicht konnte nicht geöffnet werden. Token und Netzwerk prüfen.","Impossible d’ouvrir la visionneuse. Vérifiez le jeton et le réseau.","Katselinta ei voitu avata. Tarkista tunnus ja verkko.","Kunne ikke åpne viseren. Sjekk token og nettverk.","Viewer kon niet worden geopend. Controleer token en netwerk.","无法打开同步查看器。请检查令牌和网络。"],
"Mapillary client token required. It stays in this tab's memory while the viewer is open; it is not saved or included in links.":["Mapillary-Client-Token erforderlich. Nur im Arbeitsspeicher dieses Tabs, nicht gespeichert oder in Links enthalten.","Jeton client Mapillary requis. Il reste en mémoire dans cet onglet, sans être enregistré ni ajouté aux liens.","Mapillary-asiakastunnus tarvitaan. Tunnus jää välilehden muistiin eikä tallennu linkkeihin.","Mapillary-klienttoken kreves. Den beholdes bare i fanens minne, ikke lagret eller i lenker.","Mapillary-clienttoken vereist. Alleen in het geheugen van dit tabblad, niet opgeslagen of in links.","需要 Mapillary 客户端令牌。仅保留在此标签页内存中，不会保存或加入链接。"],
"Current image":["Aktuelles Bild","Image actuelle","Nykyinen kuva","Gjeldende bilde","Huidige afbeelding","当前图像"],

"View interactive image":["Interaktives Bild anzeigen","Afficher l’image interactive","Näytä interaktiivinen kuva","Vis interaktivt bilde","Interactief beeld tonen","查看交互图像"],
"Open in Mapillary":["In Mapillary öffnen","Ouvrir dans Mapillary","Avaa Mapillaryssa","Åpne i Mapillary","Open in Mapillary","在 Mapillary 中打开"],
"Mapillary image ID":["Mapillary-Bild-ID","ID d’image Mapillary","Mapillary-kuvatunnus","Mapillary-bilde-ID","Mapillary-beeld-ID","Mapillary 图像 ID"],
"Drag to look around if this is a 360° panorama.":["Bei einem 360°-Panorama zum Umsehen ziehen.","S’il s’agit d’un panorama à 360°, faites glisser pour regarder autour de vous.","Jos kuva on 360°-panoraama, katsele ympärillesi vetämällä.","Dra i bildet for å se deg rundt hvis det er et 360°-panorama.","Sleep om rond te kijken als dit een 360°-panorama is.","如果是 360° 全景图像，请拖动查看周围。"],
"Hide image":["Bild ausblenden","Masquer l’image","Piilota kuva","Skjul bildet","Beeld verbergen","隐藏图像"],
"Images linked to the segment":["Mit dem Segment verknüpfte Bilder","Images liées au segment","Osuuteen linkitetyt kuvat","Bilder lenket til segmentet","Beelden gekoppeld aan het segment","链接到此路段的图像"],
"Image references from OSM mapillary tags. The viewer is loaded from Mapillary when you click.":["Bildreferenzen aus OSM-mapillary-Tags. Die Anzeige wird erst beim Klick von Mapillary geladen.","Références d’images issues des tags mapillary d’OSM. La visionneuse Mapillary se charge au clic.","Kuvaviitteet OSM:n mapillary-tunnisteista. Katselin ladataan Mapillarysta napsautettaessa.","Bildereferanser fra OSMs mapillary-tagger. Viseren lastes fra Mapillary ved klikk.","Beeldverwijzingen uit OSM-mapillary-tags. De viewer laadt pas na een klik vanuit Mapillary.","图像引用来自 OSM 的 mapillary 标签。点击后才从 Mapillary 加载查看器。"],
"Find by Mapillary image ID":["Nach Mapillary-Bild-ID suchen","Rechercher par ID d’image Mapillary","Etsi Mapillary-kuvatunnuksella","Søk etter Mapillary-bilde-ID","Zoek op Mapillary-beeld-ID","按 Mapillary 图像 ID 查找"],
"Find image":["Bild suchen","Rechercher l’image","Etsi kuva","Finn bilde","Zoek beeld","查找图像"],

"OSM tag snapshot":["OSM-Tag-Snapshot","Snapshot OSM","OSM-tunnistevedos","OSM-taggsnapshot","OSM-tagsnapshot","OSM 标签快照"],
"POI report":["POI-Bericht","Rapport POI","POI-raportti","POI-rapport","POI-rapport","兴趣点报告"],
"linked images from the local OSM tag snapshot":["verknüpfte Bilder aus dem lokalen OSM-Tag-Snapshot","images liées du snapshot local des tags OSM","linkitettyä kuvaa paikallisesta OSM-tunnistevedoksesta","lenkede bilder fra lokalt OSM-taggsnapshot","gekoppelde beelden uit lokale OSM-tagsnapshot","张来自本地 OSM 标签快照的关联图像"],
"OSM tag snapshot · 29 Dec 2026":["OSM-Tag-Snapshot · 29. Dez. 2026","Snapshot OSM · 29 déc. 2026","OSM-tunnistevedos · 29.12.2026","OSM-taggsnapshot · 29. des. 2026","OSM-tagsnapshot · 29 dec. 2026","OSM 标签快照 · 2026-12-29"],
"Mapillary images":["Mapillary-Bilder","images Mapillary","Mapillary-kuvaa","Mapillary-bilder","Mapillary-beelden","Mapillary 图像"],
"Searching for 360° images…":["Suche nach 360°-Bildern…","Recherche d’images à 360°…","Etsitään 360°-kuvia…","Søker etter 360°-bilder…","Zoekt naar 360°-beelden…","正在搜索 360° 图像…"],
"Mapillary API unavailable. Check your client token and try again.":["Mapillary-API nicht verfügbar. Client-Token prüfen und erneut versuchen.","API Mapillary indisponible. Vérifiez le jeton client et réessayez.","Mapillary-rajapinta ei ole käytettävissä. Tarkista asiakastunnus ja yritä uudelleen.","Mapillary-API utilgjengelig. Sjekk klienttokenet og prøv igjen.","Mapillary-API niet beschikbaar. Controleer het clienttoken en probeer opnieuw.","Mapillary API 不可用。请检查客户端令牌并重试。"],
"confirmed 360° images within 500 m":["bestätigte 360°-Bilder im Umkreis von 500 m","images à 360° confirmées à moins de 500 m","vahvistettua 360°-kuvaa 500 m:n sisällä","bekreftede 360°-bilder innen 500 m","bevestigde 360°-beelden binnen 500 m","张距步道 500 米内已确认的 360° 图像"],
"Within 500 m of the trail line. Linked feature coordinates do not identify the camera position.":["Innerhalb von 500 m zur Weglinie. Objektkoordinaten sind keine Kamerapositionen.","À moins de 500 m du tracé. Les coordonnées des objets liés ne sont pas celles de la caméra.","500 m:n sisällä reittiviivasta. Linkitettyjen kohteiden koordinaatit eivät ole kameran sijainteja.","Innen 500 m fra rutelinjen. Objektkoordinater er ikke kameraposisjoner.","Binnen 500 m van de route. Objectcoördinaten zijn geen cameraposities.","距步道线 500 米内。关联地物坐标并非相机位置。"],
"Explore Mapillary coverage on":["Mapillary-Abdeckung erkunden auf","Explorer la couverture Mapillary sur","Tutustu Mapillary-kuviin kohteessa","Utforsk Mapillary-dekning på","Bekijk Mapillary-dekking op","查看 Mapillary 覆盖："],
"Linked image":["Verknüpftes Bild","Image liée","Linkitetty kuva","Lenket bilde","Gekoppeld beeld","关联图像"],
"Confirmed panorama":["Bestätigtes Panorama","Panorama confirmé","Vahvistettu panoraama","Bekreftet panorama","Bevestigd panorama","已确认全景图像"],
"Showing first 100; all are on the map.":["Die ersten 100 werden angezeigt; alle sind auf der Karte.","Les 100 premiers sont affichés ; tous figurent sur la carte.","Näytetään 100 ensimmäistä; kaikki ovat kartalla.","Viser de første 100; alle er på kartet.","De eerste 100 worden getoond; alle staan op de kaart.","显示前 100 项；地图中显示全部。"],
"Other stages":["Andere Etappen","Autres étapes","Muut etapit","Andre etapper","Andere etappes","其他路段"],
"Search the Mapillary API for confirmed panoramic images on this stage. A Mapillary client access token is required; it is sent only to Mapillary and not saved.":["Suche bestätigte Panoramen auf dieser Etappe über die Mapillary-API. Ein Client-Token ist erforderlich; es wird nur an Mapillary gesendet und nicht gespeichert.","Recherchez des panoramas confirmés sur cette étape via l’API Mapillary. Un jeton client est requis ; il est envoyé uniquement à Mapillary et n’est pas enregistré.","Etsi vahvistettuja panoraamakuvia tällä etapilla Mapillaryn rajapinnasta. Asiakastunnus lähetetään vain Mapillarylle eikä sitä tallenneta.","Søk bekreftede panoramabilder på denne etappen via Mapillary-API-et. Klienttoken kreves; det sendes bare til Mapillary og lagres ikke.","Zoek bevestigde panoramabeelden op deze etappe via de Mapillary-API. Een clienttoken is vereist; het wordt alleen aan Mapillary verzonden en niet opgeslagen.","通过 Mapillary API 搜索本路段的已确认全景图像。需要客户端令牌；仅发送给 Mapillary，不保存。"],
"Client access token":["Client-Zugriffstoken","Jeton d’accès client","Asiakastunnus","Klienttoken","Clienttoegangstoken","客户端访问令牌"],
"Find 360° images":["360°-Bilder suchen","Trouver des images à 360°","Etsi 360°-kuvia","Finn 360°-bilder","Zoek 360°-beelden","查找 360° 图像"],
"Mapillary API documentation":["Mapillary-API-Dokumentation","Documentation de l’API Mapillary","Mapillary API -dokumentaatio","Mapillary API-dokumentasjon","Mapillary-API-documentatie","Mapillary API 文档"],
"View in Mapillary":["In Mapillary ansehen","Voir dans Mapillary","Katso Mapillaryssa","Vis i Mapillary","Bekijk in Mapillary","在 Mapillary 中查看"],
"Open image in Mapillary":["Bild in Mapillary öffnen","Ouvrir l’image dans Mapillary","Avaa kuva Mapillaryssa","Åpne bildet i Mapillary","Open beeld in Mapillary","在 Mapillary 中打开图像"],
"Confirmed panorama · camera position":["Bestätigtes Panorama · Kameraposition","Panorama confirmé · position de la caméra","Vahvistettu panoraama · kameran sijainti","Bekreftet panorama · kameraposisjon","Bevestigd panorama · camerapositie","已确认全景 · 相机位置"],
"Linked image · panorama status unknown; marker shows the linked feature, not the camera.":["Verknüpftes Bild · Panoramastatus unbekannt; der Marker zeigt das Objekt, nicht die Kamera.","Image liée · statut panoramique inconnu ; le marqueur indique l’objet, pas la caméra.","Linkitetty kuva · panoraamatieto tuntematon; merkki kuvaa kohdetta, ei kameraa.","Lenket bilde · panoramastatus ukjent; markøren viser objektet, ikke kameraet.","Gekoppeld beeld · panoramastatus onbekend; de markering toont het object, niet de camera.","关联图像 · 全景状态未知；标记显示地物而非相机位置。"],
"Linked source positions differ by up to":["Verknüpfte Quellpositionen weichen ab um bis zu","Les positions des sources liées diffèrent de jusqu’à","Linkitettyjen lähteiden sijainnit poikkeavat enintään","Lenkede kildeposisjoner avviker med opptil","Gekoppelde bronposities wijken af tot","关联来源位置最大相差"],
"Explore local imagery":["Bilder in der Umgebung erkunden","Explorer les images à proximité","Tutustu lähialueen kuviin","Utforsk bilder i nærheten","Bekijk beelden in de buurt","浏览附近图像"],
"Photos, authors and usage rights are displayed in Mapillary.":["Bilder, Urheber und Nutzungsrechte werden in Mapillary angezeigt.","Les photos, auteurs et droits d’utilisation sont affichés dans Mapillary.","Kuvat, tekijät ja käyttöoikeudet näkyvät Mapillaryssa.","Bilder, opphavspersoner og bruksrettigheter vises i Mapillary.","Foto’s, auteurs en gebruiksrechten worden in Mapillary weergegeven.","照片、作者及使用权在 Mapillary 中显示。"],
"Open shared Mapillary image":["Geteiltes Mapillary-Bild öffnen","Ouvrir l’image Mapillary partagée","Avaa jaettu Mapillary-kuva","Åpne delt Mapillary-bilde","Open gedeeld Mapillary-beeld","打开共享 Mapillary 图像"],
"Position not found in linked sources.":["Position in verknüpften Quellen nicht gefunden.","Position introuvable dans les sources liées.","Sijaintia ei löydy linkitetyistä lähteistä.","Posisjon ikke funnet i lenkede kilder.","Positie niet gevonden in gekoppelde bronnen.","关联来源中未找到位置。"],

"Grillplatser.nu places":["Grillplatser.nu-Plätze","lieux Grillplatser.nu","Grillplatser.nu-kohdetta","Grillplatser.nu-steder","Grillplatser.nu-locaties","个 Grillplatser.nu 地点"],
"Loading…":["Wird geladen…","Chargement…","Ladataan…","Laster…","Laden…","正在加载…"],
"Partial results":["Teilergebnisse","Résultats partiels","Osittaiset tulokset","Delresultater","Gedeeltelijke resultaten","部分结果"],
"Within 500 m of the trail line, straight-line distance. Not a walking route.":["Innerhalb von 500 m zur Weglinie (Luftlinie). Keine Gehroute.","À moins de 500 m du tracé du sentier, à vol d’oiseau. Pas un itinéraire pédestre.","500 m:n sisällä reittiviivasta linnuntietä. Ei kävelyreitti.","Innen 500 m fra rutelinjen i luftlinje. Ikke en gangrute.","Binnen 500 m van de routelijn, hemelsbreed. Geen wandelroute.","距步道线直线距离 500 米以内，并非步行路线。"],
"from the trail":["vom Weg","du sentier","reitiltä","fra stien","van het pad","距步道"],
"Straight-line distance":["Luftlinie","Distance à vol d’oiseau","Linnuntie","Luftlinje","Hemelsbreed","直线距离"],
"Source coordinates differ. Check the original sources.":["Die Quellkoordinaten weichen ab. Prüfe die Originalquellen.","Les coordonnées des sources diffèrent. Consultez les sources originales.","Lähteiden koordinaatit eroavat. Tarkista alkuperäiset lähteet.","Kildenes koordinater avviker. Sjekk originalkildene.","De broncoördinaten verschillen. Controleer de oorspronkelijke bronnen.","来源坐标不一致，请核对原始来源。"],
"Check facilities, access and local fire restrictions at the original sources.":["Ausstattung, Zugang und örtliche Feuerbeschränkungen in den Originalquellen prüfen.","Vérifiez les équipements, l’accès et les restrictions locales de feu dans les sources originales.","Tarkista varusteet, pääsy ja paikalliset tulentekorajoitukset alkuperäisistä lähteistä.","Sjekk utstyr, tilgang og lokale ildrestriksjoner i originalkildene.","Controleer voorzieningen, toegang en lokale vuurbeperkingen bij de oorspronkelijke bronnen.","请在原始来源核实设施、通行条件和当地用火限制。"],
"Wikipedia items on map":["Wikipedia-Objekte auf der Karte","objets Wikipédia sur la carte","Wikipedia-kohdetta kartalla","Wikipedia-objekter på kartet","Wikipedia-objecten op de kaart","个维基百科对象在地图上"],
"Loading Wikipedia items…":["Wikipedia-Objekte werden geladen…","Chargement des objets Wikipédia…","Ladataan Wikipedia-kohteita…","Laster Wikipedia-objekter…","Wikipedia-objecten laden…","正在加载维基百科对象…"],
"Wikidata unavailable · partial results":["Wikidata nicht verfügbar · Teilergebnisse","Wikidata indisponible · résultats partiels","Wikidata ei käytettävissä · osittaiset tulokset","Wikidata utilgjengelig · delresultater","Wikidata niet beschikbaar · gedeeltelijke resultaten","Wikidata 不可用 · 部分结果"],
"No Wikipedia items found":["Keine Wikipedia-Objekte gefunden","Aucun objet Wikipédia trouvé","Wikipedia-kohteita ei löytynyt","Ingen Wikipedia-objekter funnet","Geen Wikipedia-objecten gevonden","未找到维基百科对象"],
"Wikipedia items":["Wikipedia-Objekte","Objets Wikipédia","Wikipedia-kohteet","Wikipedia-objekter","Wikipedia-objecten","维基百科对象"],
"No coordinates":["Keine Koordinaten","Sans coordonnées","Ei koordinaatteja","Ingen koordinater","Geen coördinaten","无坐标"],
"Coordinate source":["Koordinatenquelle","Source des coordonnées","Koordinaattien lähde","Koordinatkilde","Bron van coördinaten","坐标来源"],
 "Stage": [
  "Etappe",
  "Étape",
  "Etappi",
  "Etappe",
  "Etappe",
  "路段"
 ],
 "See original for credit": [
  "Urheberangabe im Original",
  "Voir l’original pour les crédits",
  "Katso tekijätiedot alkuperäisestä",
  "Se originalen for kreditering",
  "Zie origineel voor naamsvermelding",
  "署名见原图"
 ],
 "Nature reserves along the trail": [
  "Naturschutzgebiete entlang des Weges",
  "Réserves naturelles le long du sentier",
  "Luonnonsuojelualueet reitin varrella",
  "Naturreservater langs ruten",
  "Natuurreservaten langs de route",
  "沿途自然保护区"
 ],
 "Stages": [
  "Etappen",
  "Étapes",
  "Etapit",
  "Etapper",
  "Etappes",
  "路段"
 ],
 "Gallery": [
  "Galerie",
  "Galerie",
  "Galleria",
  "Galleri",
  "Galerij",
  "图库"
 ],
 "Plan Your Journey": [
  "Reise planen",
  "Planifier votre voyage",
  "Suunnittele matkasi",
  "Planlegg reisen",
  "Plan je reis",
  "规划行程"
 ],
 "Trail Guide": [
  "Wanderführer",
  "Guide du sentier",
  "Reittiopas",
  "Turguide",
  "Wandelgids",
  "步道指南"
 ],
 "Explore the Stockholm Archipelago": [
  "Entdecke den Stockholmer Schärengarten",
  "Découvrez l’archipel de Stockholm",
  "Tutustu Tukholman saaristoon",
  "Utforsk Stockholms skjærgård",
  "Ontdek de archipel van Stockholm",
  "探索斯德哥尔摩群岛"
 ],
 "270 km.<br>Thousands of stories.<br><em>One connected archipelago.</em>": [
  "270 km.<br>Tausende Geschichten.<br><em>Ein verbundener Schärengarten.</em>",
  "270 km.<br>Des milliers d’histoires.<br><em>Un archipel relié.</em>",
  "270 km.<br>Tuhansia tarinoita.<br><em>Yksi yhtenäinen saaristo.</em>",
  "270 km.<br>Tusenvis av historier.<br><em>Én sammenhengende skjærgård.</em>",
  "270 km.<br>Duizenden verhalen.<br><em>Eén verbonden archipel.</em>",
  "270 公里。<br>数千个故事。<br><em>相连的群岛。</em>"
 ],
 "Start FlyBy": [
  "FlyBy starten",
  "Démarrer FlyBy",
  "Käynnistä FlyBy",
  "Start FlyBy",
  "Start FlyBy",
  "开始飞览"
 ],
 "Explore the Trail": [
  "Weg erkunden",
  "Explorer le sentier",
  "Tutustu reittiin",
  "Utforsk ruten",
  "Verken de route",
  "探索步道"
 ],
 "Featured stages": [
  "Ausgewählte Etappen",
  "Étapes à découvrir",
  "Esitellyt etapit",
  "Utvalgte etapper",
  "Uitgelichte etappes",
  "精选路段"
 ],
 "View all": [
  "Alle anzeigen",
  "Tout voir",
  "Näytä kaikki",
  "Vis alle",
  "Alles bekijken",
  "查看全部"
 ],
 "Independent demo · 29 Dec 2026 · Not for navigation": [
  "Unabhängige Demo · 29. Dez. 2026 · Nicht zur Navigation",
  "Démo indépendante · 29 déc. 2026 · Pas pour la navigation",
  "Riippumaton demo · 29.12.2026 · Ei navigointiin",
  "Uavhengig demo · 29. des. 2026 · Ikke til navigasjon",
  "Onafhankelijke demo · 29 dec. 2026 · Niet voor navigatie",
  "独立演示 · 2026年12月29日 · 不用于导航"
 ],
 "Sources & credits": [
  "Quellen & Lizenzen",
  "Sources et crédits",
  "Lähteet ja tekijätiedot",
  "Kilder og lisenser",
  "Bronnen en credits",
  "来源与署名"
 ],
 "Link copied": [
  "Link kopiert",
  "Lien copié",
  "Linkki kopioitu",
  "Lenke kopiert",
  "Link gekopieerd",
  "链接已复制"
 ],
 "Info": [
  "Info",
  "Infos",
  "Tiedot",
  "Info",
  "Info",
  "信息"
 ],
 "Follow the trail direction": [
  "Wegrichtung folgen",
  "Suivre le sens du sentier",
  "Seuraa reitin suuntaa",
  "Følg retningen på ruten",
  "Volg de richting van de route",
  "跟随步道方向"
 ],
 "Pause and face north": [
  "Pausieren und nach Norden ausrichten",
  "Mettre en pause et orienter vers le nord",
  "Pysäytä ja suuntaa pohjoiseen",
  "Sett på pause og vend mot nord",
  "Pauzeer en richt naar het noorden",
  "暂停并朝北"
 ],
 "North up": [
  "Norden oben",
  "Nord en haut",
  "Pohjoinen ylös",
  "Nord opp",
  "Noord boven",
  "北朝上"
 ],
 "Pause": [
  "Pause",
  "Pause",
  "Tauko",
  "Pause",
  "Pauze",
  "暂停"
 ],
 "Play": [
  "Abspielen",
  "Lecture",
  "Toista",
  "Spill av",
  "Afspelen",
  "播放"
 ],
 "Trail · green = protected areas · satellite offline": [
  "Weg · Grün = Schutzgebiete · Satellitenbild nicht verfügbar",
  "Sentier · vert = espaces protégés · satellite indisponible",
  "Reitti · vihreä = suojelualueet · satelliittikuva ei käytettävissä",
  "Rute · grønt = verneområder · satellittbilde utilgjengelig",
  "Route · groen = beschermde gebieden · satellietbeeld niet beschikbaar",
  "步道 · 绿色为保护区 · 卫星地图不可用"
 ],
 "unavailable": [
  "nicht verfügbar",
  "indisponible",
  "ei saatavilla",
  "utilgjengelig",
  "niet beschikbaar",
  "不可用"
 ],
 "Surface & way types": [
  "Oberflächen und Wegetypen",
  "Revêtements et types de voies",
  "Pinnat ja väylätyypit",
  "Underlag og veityper",
  "Ondergrond en wegtypen",
  "路面与路径类型"
 ],
 "Published SAT distance": [
  "Veröffentlichte SAT-Länge",
  "Distance SAT publiée",
  "Julkaistu SAT-pituus",
  "Publisert SAT-lengde",
  "Gepubliceerde SAT-afstand",
  "SAT 公布的距离"
 ],
 "Trail character": [
  "Wegbeschaffenheit",
  "Caractéristiques du sentier",
  "Reitin ominaisuudet",
  "Rutens karakter",
  "Routekenmerken",
  "步道特征"
 ],
 "All stages": [
  "Alle Etappen",
  "Toutes les étapes",
  "Kaikki etapit",
  "Alle etapper",
  "Alle etappes",
  "所有路段"
 ],
 "Search places": [
  "Orte suchen",
  "Rechercher des lieux",
  "Hae kohteita",
  "Søk etter steder",
  "Zoek plaatsen",
  "搜索地点"
 ],
 "Nearest trail point": [
  "Nächster Wegpunkt",
  "Point du sentier le plus proche",
  "Lähin reittipiste",
  "Nærmeste rutepunkt",
  "Dichtstbijzijnde routepunt",
  "最近的步道点"
 ],
 "All places": [
  "Alle Orte",
  "Tous les lieux",
  "Kaikki kohteet",
  "Alle steder",
  "Alle plaatsen",
  "所有地点"
 ],
 " linked photographs · by place": [
  " verknüpfte Fotos · nach Ort",
  " photos liées · par lieu",
  " linkitettyä kuvaa · kohteittain",
  " tilknyttede bilder · etter sted",
  " gekoppelde foto’s · per plaats",
  " 张关联照片 · 按地点"
 ],
 "Search Commons subcategories": [
  "Commons-Unterkategorien durchsuchen",
  "Rechercher dans les sous-catégories de Commons",
  "Hae Commonsin alaluokista",
  "Søk i Commons-underkategorier",
  "Zoek in Commons-subcategorieën",
  "搜索 Commons 子分类"
 ],
 "Local keyword search · straight-line distances from the camera’s trail point.": [
  "Lokale Stichwortsuche · Luftlinie vom Kamerastandpunkt auf dem Weg.",
  "Recherche locale par mot-clé · distances à vol d’oiseau depuis la caméra sur le sentier.",
  "Paikallinen avainsanahaku · etäisyydet linnuntietä kameran reittipisteestä.",
  "Lokalt nøkkelordsøk · avstand i luftlinje fra kameraets rutepunkt.",
  "Lokale zoekopdracht · afstanden in rechte lijn vanaf het camerapunt op de route.",
  "本地关键词搜索 · 距离为相机所在步道点的直线距离。"
 ],
 "Where can I grill?": [
  "Wo kann ich grillen ?",
  "Où puis-je faire un barbecue ?",
  "Missä voin grillata?",
  "Hvor kan jeg grille?",
  "Waar kan ik barbecueën?",
  "哪里可以烧烤？"
 ],
 "Scheduled example · 2 January 2027 · no live positions": [
  "Fahrplanbeispiel · 2. Januar 2027 · keine Live-Positionen",
  "Exemple d’horaires · 2 janvier 2027 · pas de positions en direct",
  "Aikatauluesimerkki · 2.1.2027 · ei reaaliaikaisia sijainteja",
  "Rutetabell-eksempel · 2. januar 2027 · ingen sanntidsposisjoner",
  "Dienstregelingsvoorbeeld · 2 januari 2027 · geen liveposities",
  "时刻表示例 · 2027年1月2日 · 无实时位置"
 ],
 "Line": [
  "Linie",
  "Ligne",
  "Linja",
  "Linje",
  "Lijn",
  "线路"
 ],
 "Short window on the island": [
  "Kurzer Aufenthalt auf der Insel",
  "Peu de temps sur l’île",
  "Lyhyt aika saarella",
  "Kort tid på øya",
  "Weinig tijd op het eiland",
  "在岛上停留时间较短"
 ],
 "Plan the connection separately to ": [
  "Anschluss separat planen bis ",
  "Planifier séparément la correspondance vers ",
  "Suunnittele jatkoyhteys erikseen kohteeseen ",
  "Planlegg forbindelsen separat til ",
  "Plan de aansluiting apart naar ",
  "请另行规划前往"
 ],
 "Connection unknown.": [
  "Verbindung unbekannt.",
  "Correspondance inconnue.",
  "Yhteys tuntematon.",
  "Forbindelsen er ukjent.",
  "Verbinding onbekend.",
  "交通连接未知。"
 ],
 "Check current departures before travelling.": [
  "Aktuelle Abfahrten vor der Reise prüfen.",
  "Vérifiez les départs actuels avant le voyage.",
  "Tarkista ajantasaiset lähdöt ennen matkaa.",
  "Kontroller aktuelle avganger før reisen.",
  "Controleer actuele vertrektijden vóór vertrek.",
  "出发前请核对最新班次。"
 ],
 "Look up vessels": [
  "Schiffe nachschlagen",
  "Rechercher des navires",
  "Hae aluksia",
  "Slå opp fartøy",
  "Zoek vaartuigen op",
  "查询船舶"
 ],
 "segments with Commons filenames · 565 unique files": [
  "Segmente mit Commons-Dateinamen · 565 eindeutige Dateien",
  "segments avec noms de fichiers Commons · 565 fichiers distincts",
  "segmenttiä, joilla Commons-tiedostonimi · 565 eri tiedostoa",
  "segmenter med Commons-filnavn · 565 unike filer",
  "segmenten met Commons-bestandsnamen · 565 unieke bestanden",
  "个含 Commons 文件名的路段 · 565 个不同文件"
 ],
 "Independent demonstration. Not for navigation.": [
  "Unabhängige Demonstration. Nicht zur Navigation.",
  "Démonstration indépendante. Pas pour la navigation.",
  "Riippumaton esittely. Ei navigointiin.",
  "Uavhengig demonstrasjon. Ikke til navigasjon.",
  "Onafhankelijke demonstratie. Niet voor navigatie.",
  "独立演示，不用于导航。"
 ],
 "adapted stages, POI and SAT app schedules. GPS length may differ from published distance.": [
  "aufbereitete Etappen, POI und Fahrpläne der SAT-App. GPS-Länge kann von der veröffentlichten Distanz abweichen.",
  "étapes, points d’intérêt et horaires de l’application SAT adaptés. La longueur GPS peut différer de la distance publiée.",
  "muokatut etapit, kohteet ja SAT-sovelluksen aikataulut. GPS-pituus voi poiketa julkaistusta pituudesta.",
  "bearbeidede etapper, POI og rutetabeller fra SAT-appen. GPS-lengden kan avvike fra publisert avstand.",
  "bewerkte etappes, POI en dienstregelingen van de SAT-app. GPS-lengte kan afwijken van de gepubliceerde afstand.",
  "改编自 SAT 的路段、兴趣点与应用时刻表。GPS 长度可能与公布距离不同。"
 ],
 "Unknown in this selection.": [
  "In dieser Auswahl unbekannt.",
  "Inconnu dans cette sélection.",
  "Tuntematon tässä valikoimassa.",
  "Ukjent i dette utvalget.",
  "Onbekend in deze selectie.",
  "当前选区中未知。"
 ],
 "pier times": [
  "Anlegestellenzeiten",
  "horaires des embarcadères",
  "laituriaikataulut",
  "bryggetider",
  "steigertijden",
  "码头时间"
 ],
 "Firewood": [
  "Brennholz",
  "Bois de chauffage",
  "Polttopuut",
  "Ved",
  "Brandhout",
  "柴火"
 ],
 "Commons request failed. Original links remain available.": [
  "Commons-Anfrage fehlgeschlagen. Originallinks bleiben verfügbar.",
  "Requête Commons échouée. Les liens originaux restent disponibles.",
  "Commons-pyyntö epäonnistui. Alkuperäiset linkit ovat saatavilla.",
  "Commons-forespørselen mislyktes. Originallenker er fortsatt tilgjengelige.",
  "Commons-verzoek mislukt. Originele links blijven beschikbaar.",
  "Commons 请求失败，原始链接仍可使用。"
 ],
 "Photo coordinates unknown": [
  "Fotokoordinaten unbekannt",
  "Coordonnées de la photo inconnues",
  "Kuvan koordinaatit tuntemattomat",
  "Bildekoordinater ukjent",
  "Fotocoördinaten onbekend",
  "照片坐标未知"
 ],
 "Atlas": [
  "Fotoatlas",
  "Atlas photo",
  "Kuva-atlas",
  "Bildeatlas",
  "Fotoatlas",
  "图片地图集"
 ],
 "segments with a Commons filename": [
  "Segmente mit Commons-Dateinamen",
  "segments avec un nom de fichier Commons",
  "segmenttiä, joilla Commons-tiedostonimi",
  "segmenter med Commons-filnavn",
  "segmenten met Commons-bestandsnaam",
  "个含 Commons 文件名的路段"
 ],
 "distinct files": [
  "eindeutige Dateien",
  "fichiers distincts",
  "eri tiedostoa",
  "unike filer",
  "unieke bestanden",
  "个不同文件"
 ],
 "Geotagged ": [
  "Georeferenziert ",
  "Géolocalisées ",
  "Paikkamerkityt ",
  "Geotagget ",
  "Geotagged ",
  "带地理标签 "
 ],
 "Purple dots mark photo coordinates. Nearby photos may show other subjects.": [
  "Violette Punkte markieren Fotokoordinaten. Fotos in der Nähe können andere Motive zeigen.",
  "Les points violets indiquent les coordonnées des photos. Les photos proches peuvent montrer d’autres sujets.",
  "Violetit pisteet merkitsevät kuvien koordinaatteja. Lähikuvissa voi olla muita aiheita.",
  "Lilla punkter markerer bildekoordinater. Bilder i nærheten kan vise andre motiver.",
  "Paarse stippen markeren fotocoördinaten. Nabije foto’s kunnen andere onderwerpen tonen.",
  "紫色点表示照片坐标。附近照片可能展示其他对象。"
 ],
 "Hide dots": [
  "Punkte ausblenden",
  "Masquer les points",
  "Piilota pisteet",
  "Skjul punkter",
  "Verberg punten",
  "隐藏点"
 ],
 "Show dots": [
  "Punkte anzeigen",
  "Afficher les points",
  "Näytä pisteet",
  "Vis punkter",
  "Toon punten",
  "显示点"
 ],
 "More near here": [
  "Mehr in der Nähe",
  "Plus à proximité",
  "Lisää lähistöltä",
  "Flere her i nærheten",
  "Meer in de buurt",
  "查看更多附近照片"
 ],
 "Segments": [
  "Segmente",
  "Segments",
  "Segmentit",
  "Segmenter",
  "Segmenten",
  "路段"
 ],
 "Trail": [
  "Weg",
  "Sentier",
  "Reitti",
  "Rute",
  "Route",
  "步道"
 ],
 "Reports": [
  "Meldungen",
  "Signalements",
  "Ilmoitukset",
  "Rapporter",
  "Meldingen",
  "报告"
 ],
 "Layers": [
  "Ebenen",
  "Couches",
  "Tasot",
  "Lag",
  "Lagen",
  "图层"
 ],
 "segments": [
  "Segmente",
  "segments",
  "segmenttiä",
  "segmenter",
  "segmenten",
  "个路段"
 ],
 "Map layers": [
  "Kartenebenen",
  "Couches cartographiques",
  "Karttatasot",
  "Kartlag",
  "Kaartlagen",
  "地图图层"
 ],
 "Segment midpoints": [
  "Segmentmittelpunkte",
  "Milieux des segments",
  "Segmenttien keskipisteet",
  "Segmentenes midtpunkter",
  "Middelpunten van segmenten",
  "路段中点"
 ],
 "Photo locations": [
  "Fotostandorte",
  "Emplacements des photos",
  "Kuvien sijainnit",
  "Bildesteder",
  "Fotolocaties",
  "照片位置"
 ],
 "View reports": [
  "Meldungen anzeigen",
  "Voir les signalements",
  "Näytä ilmoitukset",
  "Vis rapporter",
  "Bekijk meldingen",
  "查看报告"
 ],
 "OSM tags · 29 Dec 2026. A tagged place or segment does not guarantee a continuous accessible route.": [
  "OSM-Tags · 29. Dez. 2026. Ein gekennzeichneter Ort oder Abschnitt garantiert keinen durchgehend barrierefreien Weg.",
  "Tags OSM · 29 déc. 2026. Un lieu ou segment étiqueté ne garantit pas un itinéraire accessible continu.",
  "OSM-tunnisteet · 29.12.2026. Merkitty paikka tai segmentti ei takaa yhtenäistä esteetöntä reittiä.",
  "OSM-tagger · 29. des. 2026. Et merket sted eller segment garanterer ikke en sammenhengende tilgjengelig rute.",
  "OSM-tags · 29 dec. 2026. Een gemarkeerde plaats of segment garandeert geen doorlopend toegankelijke route.",
  "OSM 标签 · 2026年12月29日。标记的地点或路段不保证整条路线无障碍。"
 ],
 "Show entire trail": [
  "Gesamten Weg anzeigen",
  "Afficher tout le sentier",
  "Näytä koko reitti",
  "Vis hele ruten",
  "Toon de hele route",
  "显示整条步道"
 ],
 "All segments": [
  "Alle Segmente",
  "Tous les segments",
  "Kaikki segmentit",
  "Alle segmenter",
  "Alle segmenten",
  "所有路段"
 ],
 "geometries loaded": [
  "Geometrien geladen",
  "géométries chargées",
  "geometriaa ladattu",
  "geometrier lastet",
  "geometrieën geladen",
  "个几何数据已加载"
 ],
 "Retry": [
  "Erneut versuchen",
  "Réessayer",
  "Yritä uudelleen",
  "Prøv igjen",
  "Opnieuw proberen",
  "重试"
 ],
 "SAT marking · example from Arholma": [
  "SAT-Markierung · Beispiel aus Arholma",
  "Balisage SAT · exemple d’Arholma",
  "SAT-merkintä · esimerkki Arholmasta",
  "SAT-merking · eksempel fra Arholma",
  "SAT-markering · voorbeeld uit Arholma",
  "SAT 标记 · Arholma 示例"
 ],
 "Example · OSM Wiki (not this segment)": [
  "Beispiel · OSM-Wiki (nicht dieser Abschnitt)",
  "Exemple · wiki OSM (pas ce segment)",
  "Esimerkki · OSM-wiki (ei tämä segmentti)",
  "Eksempel · OSM Wiki (ikke dette segmentet)",
  "Voorbeeld · OSM-wiki (niet dit segment)",
  "示例 · OSM Wiki（非本路段）"
 ],
 "Open image source": [
  "Bildquelle öffnen",
  "Ouvrir la source de l’image",
  "Avaa kuvan lähde",
  "Åpne bildekilden",
  "Open afbeeldingsbron",
  "打开图片来源"
 ],
 "Additional OSM tags": [
  "Weitere OSM-Tags",
  "Autres tags OSM",
  "Muut OSM-tunnisteet",
  "Øvrige OSM-tagger",
  "Overige OSM-tags",
  "其他 OSM 标签"
 ],
 "Photo linked in OSM": [
  "In OSM verknüpftes Foto",
  "Photo liée dans OSM",
  "OSM:ään linkitetty kuva",
  "Bilde lenket i OSM",
  "Foto gekoppeld in OSM",
  "OSM 关联照片"
 ],
 "Preview unavailable · open the original": [
  "Vorschau nicht verfügbar · Original öffnen",
  "Aperçu indisponible · ouvrir l’original",
  "Esikatselu ei saatavilla · avaa alkuperäinen",
  "Forhåndsvisning utilgjengelig · åpne originalen",
  "Voorbeeld niet beschikbaar · open het origineel",
  "预览不可用 · 打开原图"
 ],
 "Photo linked to this segment in OSM": [
  "In OSM mit diesem Segment verknüpftes Foto",
  "Photo liée à ce segment dans OSM",
  "Tähän segmenttiin OSM:ssä linkitetty kuva",
  "Foto lenket til segmentet i OSM",
  "Foto gekoppeld aan dit segment in OSM",
  "OSM 中与本路段关联的照片"
 ],
 "CC0 according to the OSM tag · check the original file": [
  "CC0 laut OSM-Tag · Originaldatei prüfen",
  "CC0 selon le tag OSM · vérifier le fichier original",
  "CC0 OSM-tunnisteen mukaan · tarkista alkuperäinen tiedosto",
  "CC0 ifølge OSM-taggen · se originalfilen",
  "CC0 volgens de OSM-tag · controleer het originele bestand",
  "根据 OSM 标签为 CC0 · 请核对原文件"
 ],
 "Midpoint": [
  "Mittelpunkt",
  "Point médian",
  "Keskipiste",
  "Midtpunkt",
  "Middelpunt",
  "中点"
 ],
 "Geometry unavailable": [
  "Geometrie nicht verfügbar",
  "Géométrie indisponible",
  "Geometria ei saatavilla",
  "Geometri utilgjengelig",
  "Geometrie niet beschikbaar",
  "几何数据不可用"
 ],
 "CC-9 is the raw OSM value. Check the original file on Commons for the licence.": [
  "CC-9 ist der OSM-Rohwert. Lizenz in der Originaldatei auf Commons prüfen.",
  "CC-9 est la valeur OSM brute. Vérifier la licence du fichier original sur Commons.",
  "CC-9 on OSM:n raaka-arvo. Tarkista lisenssi Commonsin alkuperäisestä tiedostosta.",
  "CC-9 er råverdien i OSM. Sjekk originalfilen på Commons for lisensen.",
  "CC-9 is de ruwe OSM-waarde. Controleer de licentie bij het originele Commons-bestand.",
  "CC-9 为 OSM 原始值。请在 Commons 原文件中核对许可。"
 ],
 "Trail properties": [
  "Wegeigenschaften",
  "Caractéristiques du sentier",
  "Reitin ominaisuudet",
  "Ruteegenskaper",
  "Route-eigenschappen",
  "步道属性"
 ],
 "Show segment": [
  "Segment anzeigen",
  "Afficher le segment",
  "Näytä segmentti",
  "Vis segment",
  "Toon segment",
  "显示路段"
 ],
 "Unknown": [
  "Unbekannt",
  "Inconnu",
  "Tuntematon",
  "Ukjent",
  "Onbekend",
  "未知"
 ],
 "Surface": [
  "Oberfläche",
  "Revêtement",
  "Pinta",
  "Underlag",
  "Ondergrond",
  "路面"
 ],
 "Way type": [
  "Wegetyp",
  "Type de voie",
  "Väylätyyppi",
  "Veitype",
  "Wegtype",
  "路径类型"
 ],
 "seg.": [
  "Seg.",
  "seg.",
  "seg.",
  "seg.",
  "seg.",
  "段"
 ],
 "By number of segments · lengths unavailable": [
  "Nach Segmentanzahl · Längen nicht verfügbar",
  "Par nombre de segments · longueurs indisponibles",
  "Segmenttien lukumäärän mukaan · pituudet puuttuvat",
  "Etter segmentantall · lengder mangler",
  "Op aantal segmenten · lengtes onbekend",
  "按路段数量 · 长度不可用"
 ],
 "tags: 29 Dec 2026": [
  "Tags: 29. Dez. 2026",
  "tags : 29 déc. 2026",
  "tunnisteet: 29.12.2026",
  "tagger: 29. des. 2026",
  "tags: 29 dec. 2026",
  "标签：2026年12月29日"
 ],
 "by length": [
  "nach Länge",
  "par longueur",
  "pituuden mukaan",
  "etter lengde",
  "op lengte",
  "按长度"
 ],
 "by segment count": [
  "nach Segmentanzahl",
  "par nombre de segments",
  "segmenttien mukaan",
  "etter segmentantall",
  "op segmentaantal",
  "按路段数量"
 ],
 "SAT statistics and map": [
  "SAT-Statistik und Karte",
  "Statistiques et carte SAT",
  "SAT-tilastot ja kartta",
  "SAT-statistikk og kart",
  "SAT-statistieken en kaart",
  "SAT 统计与地图"
 ],
 "Reported problems": [
  "Gemeldete Probleme",
  "Problèmes signalés",
  "Ilmoitetut ongelmat",
  "Rapporterte problemer",
  "Gemelde problemen",
  "已报告的问题"
 ],
 "Checking reported problems…": [
  "Meldungen werden geprüft…",
  "Vérification des signalements…",
  "Tarkistetaan ilmoituksia…",
  "Kontrollerer rapporterte problemer…",
  "Meldingen controleren…",
  "正在检查已报告的问题…"
 ],
 "Report status unavailable": [
  "Meldungsstatus nicht verfügbar",
  "État des signalements indisponible",
  "Ilmoitusten tila ei saatavilla",
  "Rapportstatus utilgjengelig",
  "Meldingsstatus niet beschikbaar",
  "报告状态不可用"
 ],
 "active reports": [
  "aktive Meldungen",
  "signalements actifs",
  "aktiivista ilmoitusta",
  "aktive rapporter",
  "actieve meldingen",
  "条有效报告"
 ],
 "No active problems": [
  "Keine aktiven Probleme",
  "Aucun problème actif",
  "Ei aktiivisia ongelmia",
  "Ingen aktive problemer",
  "Geen actieve problemen",
  "无有效问题报告"
 ],
 "SAT checked": [
  "SAT geprüft",
  "SAT vérifié",
  "SAT tarkistettu",
  "SAT kontrollert",
  "SAT gecontroleerd",
  "已检查 SAT"
 ],
 "Check source": [
  "Quelle prüfen",
  "Vérifier la source",
  "Tarkista lähde",
  "Kontroller kilden",
  "Controleer de bron",
  "核查来源"
 ],
 "Close": [
  "Schließen",
  "Fermer",
  "Sulje",
  "Lukk",
  "Sluiten",
  "关闭"
 ],
 "Public report": [
  "Öffentliche Meldung",
  "Signalement public",
  "Julkinen ilmoitus",
  "Offentlig rapport",
  "Openbare melding",
  "公开报告"
 ],
 "Show on map": [
  "Auf Karte anzeigen",
  "Afficher sur la carte",
  "Näytä kartalla",
  "Vis på kartet",
  "Toon op kaart",
  "在地图上显示"
 ],
 "Checked at": [
  "Geprüft um",
  "Vérifié à",
  "Tarkistettu",
  "Kontrollert",
  "Gecontroleerd om",
  "检查时间"
 ],
 "Map geometry unavailable; list still available.": [
  "Kartengeometrie nicht verfügbar; Liste bleibt verfügbar.",
  "Géométrie indisponible ; liste toujours disponible.",
  "Karttageometria ei saatavilla; lista on käytettävissä.",
  "Kartgeometri utilgjengelig; listen er fortsatt tilgjengelig.",
  "Kaartgeometrie niet beschikbaar; lijst blijft beschikbaar.",
  "地图几何数据不可用；列表仍可查看。"
 ],
 "All active reports": [
  "Alle aktiven Meldungen",
  "Tous les signalements actifs",
  "Kaikki aktiiviset ilmoitukset",
  "Alle aktive rapporter",
  "Alle actieve meldingen",
  "所有有效报告"
 ],
 "Refresh": [
  "Aktualisieren",
  "Actualiser",
  "Päivitä",
  "Oppdater",
  "Vernieuwen",
  "刷新"
 ],
 "Open at SAT": [
  "Bei SAT öffnen",
  "Ouvrir sur SAT",
  "Avaa SAT:ssa",
  "Åpne hos SAT",
  "Open bij SAT",
  "在 SAT 打开"
 ],
 "Source & terms": [
  "Quelle und Bedingungen",
  "Source et conditions",
  "Lähde ja ehdot",
  "Kilde og vilkår",
  "Bron en voorwaarden",
  "来源与条款"
 ],
 "Published SAT reports only. An empty list does not guarantee that the trail is free from obstacles.": [
  "Nur veröffentlichte SAT-Meldungen. Eine leere Liste garantiert keinen hindernisfreien Weg.",
  "Signalements SAT publiés uniquement. Une liste vide ne garantit pas un sentier sans obstacles.",
  "Vain julkaistut SAT-ilmoitukset. Tyhjä lista ei takaa esteetöntä reittiä.",
  "Kun publiserte SAT-rapporter. En tom liste garanterer ikke en hindringsfri rute.",
  "Alleen gepubliceerde SAT-meldingen. Een lege lijst garandeert geen obstakelvrije route.",
  "仅显示 SAT 已发布的报告。空列表不保证步道没有障碍。"
 ],
 "SAT links are hints. Only live P14545 confirms Wikidata IDs. Missing means absent from this sample.": [
  "SAT-Links sind Hinweise. Nur aktuelle P14545-Daten bestätigen Wikidata-IDs. Fehlend bezieht sich auf diese Stichprobe.",
  "Les liens SAT sont des indices. Seule la propriété P14545 en direct confirme les identifiants Wikidata. Manquant signifie absent de cet échantillon.",
  "SAT-linkit ovat vihjeitä. Vain ajantasainen P14545 vahvistaa Wikidata-tunnisteet. Puuttuva tarkoittaa, ettei tietoa ole otoksessa.",
  "SAT-lenker er ledetråder. Bare hentet P14545 bekrefter Wikidata-ID-er. Mangler betyr fravær i utvalget.",
  "SAT-links zijn aanwijzingen. Alleen actuele P14545 bevestigt Wikidata-ID’s. Ontbrekend betekent afwezig in deze steekproef.",
  "SAT 链接仅供参考。只有实时 P14545 能确认 Wikidata ID。缺失指本样本中不存在。"
 ],
 "Edit": [
  "Bearbeiten",
  "Modifier",
  "Muokkaa",
  "Rediger",
  "Bewerken",
  "编辑"
 ],
 "missing ": [
  "fehlend ",
  "manquant ",
  "puuttuu ",
  "mangler ",
  "ontbrekend ",
  "缺失 "
 ],
 "Vessel register only. No verified assignment to this departure.": [
  "Nur Schiffsregister. Keine bestätigte Zuordnung zu dieser Abfahrt.",
  "Registre des navires uniquement. Aucun navire confirmé pour ce départ.",
  "Vain alusrekisteri. Alusta ei ole vahvistettu tälle lähdölle.",
  "Kun fartøyregister. Ingen bekreftet tilordning til denne avgangen.",
  "Alleen schepenregister. Geen bevestigde koppeling aan dit vertrek.",
  "仅船舶登记册，未确认此班次对应船舶。"
 ],
 "Register unavailable": [
  "Register nicht verfügbar",
  "Registre indisponible",
  "Rekisteri ei saatavilla",
  "Registeret utilgjengelig",
  "Register niet beschikbaar",
  "登记册不可用"
 ],
 "matches": [
  "Treffer",
  "résultats",
  "osumaa",
  "treff",
  "resultaten",
  "条匹配结果"
 ],
 "Open Commons directly": [
  "Commons direkt öffnen",
  "Ouvrir Commons directement",
  "Avaa Commons suoraan",
  "Åpne Commons direkte",
  "Open Commons direct",
  "直接打开 Commons"
 ],
 "Wheelchair": [
  "Rollstuhl",
  "Fauteuil roulant",
  "Pyörätuoli",
  "Rullestol",
  "Rolstoel",
  "轮椅"
 ],
 "On foot": [
  "Zu Fuß",
  "À pied",
  "Jalan",
  "Til fots",
  "Te voet",
  "步行"
 ],
 "Width": [
  "Breite",
  "Largeur",
  "Leveys",
  "Bredde",
  "Breedte",
  "宽度"
 ],
 "Smoothness": [
  "Befahrbarkeit",
  "Régularité",
  "Tasaisuus",
  "Jevnhet",
  "Vlakheid",
  "平整度"
 ],
 "Track grade": [
  "Wegqualität",
  "Qualité de la piste",
  "Ajotien luokka",
  "Veistandard",
  "Wegkwaliteit",
  "道路等级"
 ],
 "Difficulty": [
  "Schwierigkeit",
  "Difficulté",
  "Vaikeustaso",
  "Vanskelighetsgrad",
  "Moeilijkheid",
  "难度"
 ],
 "Visibility": [
  "Sichtbarkeit",
  "Visibilité",
  "Näkyvyys",
  "Synlighet",
  "Zichtbaarheid",
  "可见度"
 ],
 "Trail marking": [
  "Wegmarkierung",
  "Balisage",
  "Reittimerkintä",
  "Rutemerking",
  "Routemarkering",
  "步道标记"
 ],
 "Wheelchair accessible": [
  "Rollstuhlgerecht",
  "Accessible en fauteuil roulant",
  "Pyörätuolilla esteetön",
  "Rullestoltilgjengelig",
  "Rolstoeltoegankelijk",
  "轮椅可通行"
 ],
 "Not wheelchair accessible": [
  "Nicht rollstuhlgerecht",
  "Non accessible en fauteuil roulant",
  "Ei esteetön pyörätuolilla",
  "Ikke rullestoltilgjengelig",
  "Niet rolstoeltoegankelijk",
  "轮椅不可通行"
 ],
 "Limited accessibility": [
  "Eingeschränkte Zugänglichkeit",
  "Accessibilité limitée",
  "Rajoitettu esteettömyys",
  "Begrenset tilgjengelighet",
  "Beperkt toegankelijk",
  "无障碍通行受限"
 ],
 "Compacted gravel": [
  "Verdichteter Schotter",
  "Gravier compacté",
  "Tiivistetty sora",
  "Komprimert grus",
  "Verdicht grind",
  "压实碎石"
 ],
 "Gravel": [
  "Schotter",
  "Gravier",
  "Sora",
  "Grus",
  "Grind",
  "碎石"
 ],
 "Fine gravel (loose)": [
  "Feiner loser Kies",
  "Gravier fin meuble",
  "Hieno irtosora",
  "Fin, løs grus",
  "Fijn los grind",
  "细松散碎石"
 ],
 "Asphalt": [
  "Asphalt",
  "Asphalte",
  "Asfaltti",
  "Asfalt",
  "Asfalt",
  "沥青"
 ],
 "Natural ground": [
  "Naturboden",
  "Sol naturel",
  "Luonnonpohja",
  "Naturmark",
  "Natuurlijke ondergrond",
  "自然地面"
 ],
 "Bare earth": [
  "Offener Erdboden",
  "Terre nue",
  "Paljas maa",
  "Bar jord",
  "Kale aarde",
  "裸土"
 ],
 "Earth": [
  "Erde",
  "Terre",
  "Maa",
  "Jord",
  "Aarde",
  "泥土"
 ],
 "Unpaved": [
  "Unbefestigt",
  "Non revêtu",
  "Päällystämätön",
  "Uten fast dekke",
  "Onverhard",
  "未铺装"
 ],
 "Grass": [
  "Gras",
  "Herbe",
  "Ruoho",
  "Gress",
  "Gras",
  "草地"
 ],
 "Wood": [
  "Holz",
  "Bois",
  "Puu",
  "Tre",
  "Hout",
  "木材"
 ],
 "Rock": [
  "Fels",
  "Roche",
  "Kallio",
  "Berg",
  "Rots",
  "岩石"
 ],
 "Bare rock": [
  "Blanker Fels",
  "Roche nue",
  "Avokallio",
  "Svaberg",
  "Kale rots",
  "裸露岩石"
 ],
 "Sand": [
  "Sand",
  "Sable",
  "Hiekka",
  "Sand",
  "Zand",
  "沙地"
 ],
 "Concrete": [
  "Beton",
  "Béton",
  "Betoni",
  "Betong",
  "Beton",
  "混凝土"
 ],
 "Cement": [
  "Zement",
  "Ciment",
  "Sementti",
  "Sement",
  "Cement",
  "水泥"
 ],
 "Forest floor": [
  "Waldboden",
  "Sol forestier",
  "Metsänpohja",
  "Skogbunn",
  "Bosbodem",
  "林地"
 ],
 "Pebbles": [
  "Kieselsteine",
  "Galets",
  "Pyöreät pikkukivet",
  "Rullestein",
  "Kiezels",
  "卵石"
 ],
 "Unhewn cobblestone": [
  "Unbehauene Pflastersteine",
  "Pavés non taillés",
  "Luonnonkivipäällyste",
  "Uhogd brostein",
  "Onbewerkte kasseien",
  "未切割鹅卵石"
 ],
 "Path": [
  "Pfad",
  "Sentier",
  "Polku",
  "Sti",
  "Pad",
  "小径"
 ],
 "Track": [
  "Wirtschaftsweg",
  "Piste",
  "Ajoura",
  "Kjørevei",
  "Landweg",
  "土路"
 ],
 "Footway": [
  "Fußweg",
  "Chemin piéton",
  "Jalankulkuväylä",
  "Gangvei",
  "Voetpad",
  "人行道"
 ],
 "Service road": [
  "Dienstweg",
  "Voie de service",
  "Huoltotie",
  "Servicevei",
  "Dienstweg",
  "服务道路"
 ],
 "Residential road": [
  "Wohnstraße",
  "Rue résidentielle",
  "Asuntokatu",
  "Boliggate",
  "Woonstraat",
  "住宅区道路"
 ],
 "Minor road": [
  "Nebenstraße",
  "Route mineure",
  "Pienempi tie",
  "Mindre vei",
  "Kleine weg",
  "小型道路"
 ],
 "Tertiary road": [
  "Tertiärstraße",
  "Route tertiaire",
  "Tertiääritie",
  "Tertiærvei",
  "Tertiaire weg",
  "三级道路"
 ],
 "Secondary road": [
  "Sekundärstraße",
  "Route secondaire",
  "Sekundaaritie",
  "Sekundærvei",
  "Secundaire weg",
  "二级道路"
 ],
 "Steps": [
  "Treppen",
  "Marches",
  "Portaat",
  "Trapper",
  "Trappen",
  "台阶"
 ],
 "Designated for pedestrians": [
  "Für Fußgänger ausgewiesen",
  "Réservé aux piétons",
  "Jalankululle osoitettu",
  "Beregnet for fotgjengere",
  "Bestemd voor voetgangers",
  "指定供行人使用"
 ],
 "Walking permitted": [
  "Zu Fuß erlaubt",
  "Marche autorisée",
  "Jalankulku sallittu",
  "Gange tillatt",
  "Lopen toegestaan",
  "允许步行"
 ],
 "Walking permitted by owner": [
  "Zu Fuß vom Eigentümer gestattet",
  "Marche autorisée par le propriétaire",
  "Jalankulku sallittu maanomistajan luvalla",
  "Gange tillatt av grunneier",
  "Lopen toegestaan door eigenaar",
  "业主允许步行"
 ],
 "Walking prohibited": [
  "Zu Fuß verboten",
  "Marche interdite",
  "Jalankulku kielletty",
  "Gange forbudt",
  "Lopen verboden",
  "禁止步行"
 ],
 "Hiking": [
  "Wandern",
  "Randonnée",
  "Vaellus",
  "Vandring",
  "Wandelen",
  "徒步"
 ],
 "Mountain hiking": [
  "Bergwandern",
  "Randonnée en montagne",
  "Vuoristovaellus",
  "Fjellvandring",
  "Bergwandelen",
  "山地徒步"
 ],
 "Demanding mountain hiking": [
  "Anspruchsvolles Bergwandern",
  "Randonnée en montagne exigeante",
  "Vaativa vuoristovaellus",
  "Krevende fjellvandring",
  "Veeleisend bergwandelen",
  "高难度山地徒步"
 ],
 "Excellent": [
  "Ausgezeichnet",
  "Excellent",
  "Erinomainen",
  "Utmerket",
  "Uitstekend",
  "极佳"
 ],
 "Good": [
  "Gut",
  "Bon",
  "Hyvä",
  "God",
  "Goed",
  "良好"
 ],
 "Intermediate": [
  "Mittel",
  "Moyen",
  "Kohtalainen",
  "Middels",
  "Matig",
  "一般"
 ],
 "Bad": [
  "Schlecht",
  "Mauvais",
  "Huono",
  "Dårlig",
  "Slecht",
  "差"
 ],
 "Very bad": [
  "Sehr schlecht",
  "Très mauvais",
  "Erittäin huono",
  "Svært dårlig",
  "Zeer slecht",
  "很差"
 ],
 "Not visible": [
  "Nicht sichtbar",
  "Non visible",
  "Ei näkyvissä",
  "Ikke synlig",
  "Niet zichtbaar",
  "不可见"
 ],
 "Marked with symbols": [
  "Mit Symbolen markiert",
  "Balisé par des symboles",
  "Merkitty symboleilla",
  "Merket med symboler",
  "Gemarkeerd met symbolen",
  "使用符号标记"
 ],
 "Marked with poles": [
  "Mit Pfosten markiert",
  "Balisé par des poteaux",
  "Merkitty pylväillä",
  "Merket med stolper",
  "Gemarkeerd met palen",
  "使用立柱标记"
 ],
 "Marked": [
  "Markiert",
  "Balisé",
  "Merkitty",
  "Merket",
  "Gemarkeerd",
  "有标记"
 ],
 "Not marked": [
  "Nicht markiert",
  "Non balisé",
  "Merkitsemätön",
  "Ikke merket",
  "Niet gemarkeerd",
  "无标记"
 ],
 "Very good": [
  "Sehr gut",
  "Très bon",
  "Erittäin hyvä",
  "Svært god",
  "Zeer goed",
  "很好"
 ],
 "Horrible": [
  "Sehr schwierig",
  "Très difficile",
  "Erittäin vaikea",
  "Svært vanskelig",
  "Zeer moeilijk",
  "非常困难"
 ],
 "Very horrible": [
  "Extrem schwierig",
  "Extrêmement difficile",
  "Äärimmäisen vaikea",
  "Ekstremt vanskelig",
  "Extreem moeilijk",
  "极其困难"
 ],
 "Impassable": [
  "Unpassierbar",
  "Impraticable",
  "Kulkukelvoton",
  "Ufremkommelig",
  "Onbegaanbaar",
  "不可通行"
 ],
 "Grade 1": [
  "Klasse 1",
  "Classe 1",
  "Luokka 1",
  "Klasse 1",
  "Klasse 1",
  "1 级"
 ],
 "Grade 2": [
  "Klasse 2",
  "Classe 2",
  "Luokka 2",
  "Klasse 2",
  "Klasse 2",
  "2 级"
 ],
 "Grade 3": [
  "Klasse 3",
  "Classe 3",
  "Luokka 3",
  "Klasse 3",
  "Klasse 3",
  "3 级"
 ],
 "Grade 4": [
  "Klasse 4",
  "Classe 4",
  "Luokka 4",
  "Klasse 4",
  "Klasse 4",
  "4 级"
 ],
 "Grade 5": [
  "Klasse 5",
  "Classe 5",
  "Luokka 5",
  "Klasse 5",
  "Klasse 5",
  "5 级"
 ],
 "Compacted aggregate": [
  "Verdichtetes Gesteinsgemisch",
  "Granulats compactés",
  "Tiivistetty kiviaines",
  "Komprimert steinmateriale",
  "Verdicht steengranulaat",
  "压实骨料"
 ],
 "Fine gravel": [
  "Feiner Kies",
  "Gravier fin",
  "Hieno sora",
  "Fin grus",
  "Fijn grind",
  "细碎石"
 ],
 "Dirt": [
  "Erdboden",
  "Terre",
  "Maa",
  "Jord",
  "Aarde",
  "泥土"
 ],
 "Rough cobblestone": [
  "Grobe Pflastersteine",
  "Pavés irréguliers",
  "Epätasainen mukulakivi",
  "Ujevn brostein",
  "Ongelijke kasseien",
  "不平整石铺路"
 ],
 "Photo atlas": [
  "Fotoatlas",
  "Atlas photo",
  "Kuva-atlas",
  "Bildeatlas",
  "Fotoatlas",
  "图片地图集"
 ],
 "Along the trail": [
  "Entlang des Weges",
  "Le long du sentier",
  "Reitin varrella",
  "Langs ruten",
  "Langs de route",
  "沿途"
 ],
 "Open Data Audit": [
  "Open-Data-Prüfung",
  "Audit des données ouvertes",
  "Avoimen datan auditointi",
  "Åpen data-audit",
  "Open-data-audit",
  "开放数据审计"
 ],
 "Current stage": [
  "Aktuelle Etappe",
  "Étape actuelle",
  "Nykyinen etappi",
  "Aktuell etappe",
  "Huidige etappe",
  "当前路段"
 ],
 "SAT FlyBy": [
  "SAT FlyBy",
  "SAT FlyBy",
  "SAT FlyBy",
  "SAT FlyBy",
  "SAT FlyBy",
  "SAT FlyBy"
 ],
 "Language": [
  "Sprache",
  "Langue",
  "Kieli",
  "Språk",
  "Taal",
  "语言"
 ],
 "Menu": [
  "Menü",
  "Menu",
  "Valikko",
  "Meny",
  "Menu",
  "菜单"
 ],
 "Previous": [
  "Zurück",
  "Précédent",
  "Edellinen",
  "Forrige",
  "Vorige",
  "上一个"
 ],
 "Next": [
  "Weiter",
  "Suivant",
  "Seuraava",
  "Neste",
  "Volgende",
  "下一个"
 ],
 "Zoom in": [
  "Vergrößern",
  "Agrandir",
  "Lähennä",
  "Zoom inn",
  "Inzoomen",
  "放大"
 ],
 "Zoom out": [
  "Verkleinern",
  "Réduire",
  "Loitonna",
  "Zoom ut",
  "Uitzoomen",
  "缩小"
 ],
 "Play / pause": [
  "Abspielen / Pause",
  "Lecture / pause",
  "Toista / tauko",
  "Spill av / pause",
  "Afspelen / pauze",
  "播放 / 暂停"
 ],
 "Approx. {n} km · length-weighted": [
  "Ca. {n} km · längengewichtet",
  "Env. {n} km · pondéré par longueur",
  "Noin {n} km · pituuspainotettu",
  "Ca. {n} km · lengdevektet",
  "Ca. {n} km · lengtegewogen",
  "约 {n} 公里 · 按长度加权"
 ],
 "Shelter": [
  "Schutzhütte",
  "Abri",
  "Laavu",
  "Gapahuk",
  "Schuilplaats",
  "避风棚"
 ],
 "Grill & firewood": [
  "Grill & Brennholz",
  "Barbecue et bois",
  "Grilli ja polttopuut",
  "Grill og ved",
  "Barbecue en brandhout",
  "烧烤与柴火"
 ],
 "Reserves": [
  "Schutzgebiete",
  "Réserves",
  "Suojelualueet",
  "Verneområder",
  "Reservaten",
  "保护区"
 ],
 "History": [
  "Geschichte",
  "Histoire",
  "Historia",
  "Historie",
  "Geschiedenis",
  "历史"
 ],
 "Boats": [
  "Boote",
  "Bateaux",
  "Veneet",
  "Båter",
  "Boten",
  "船舶"
 ],
 "Day trip": [
  "Tagesausflug",
  "Excursion à la journée",
  "Päiväretki",
  "Dagstur",
  "Dagtocht",
  "一日游"
 ],
 "Water": [
  "Trinkwasser",
  "Eau potable",
  "Juomavesi",
  "Drikkevann",
  "Drinkwater",
  "饮用水"
 ],
 "Activity": [
  "Aktivität",
  "Activité",
  "Aktiviteetti",
  "Aktivitet",
  "Activiteit",
  "活动"
 ],
 "Swimming area": [
  "Badestelle",
  "Lieu de baignade",
  "Uimapaikka",
  "Badeplass",
  "Zwemlocatie",
  "游泳区"
 ],
 "Sauna": [
  "Sauna",
  "Sauna",
  "Sauna",
  "Badstue",
  "Sauna",
  "桑拿"
 ],
 "Accommodation": [
  "Unterkunft",
  "Hébergement",
  "Majoitus",
  "Overnatting",
  "Accommodatie",
  "住宿"
 ],
 "Shop": [
  "Geschäft",
  "Boutique",
  "Kauppa",
  "Butikk",
  "Winkel",
  "商店"
 ],
 "Building / site": [
  "Gebäude / Ort",
  "Bâtiment / site",
  "Rakennus / kohde",
  "Bygning / sted",
  "Gebouw / locatie",
  "建筑 / 地点"
 ],
 "Shower": [
  "Dusche",
  "Douche",
  "Suihku",
  "Dusj",
  "Douche",
  "淋浴"
 ],
 "Lighthouse": [
  "Leuchtturm",
  "Phare",
  "Majakka",
  "Fyr",
  "Vuurtoren",
  "灯塔"
 ],
 "Ferry pier": [
  "Fähranleger",
  "Embarcadère",
  "Lauttalaituri",
  "Ferjekai",
  "Veersteiger",
  "渡轮码头"
 ],
 "Firepit": [
  "Feuerstelle",
  "Foyer aménagé",
  "Tulentekopaikka",
  "Bålplass",
  "Vuurplaats",
  "篝火点"
 ],
 "Harbour": [
  "Hafen",
  "Port",
  "Satama",
  "Havn",
  "Haven",
  "港口"
 ],
 "Groceries": [
  "Lebensmittel",
  "Alimentation",
  "Ruokakauppa",
  "Dagligvarer",
  "Boodschappen",
  "食品杂货"
 ],
 "Defibrillator": [
  "Defibrillator",
  "Défibrillateur",
  "Defibrillaattori",
  "Hjertestarter",
  "AED",
  "自动体外除颤器"
 ],
 "Church / culture": [
  "Kirche / Kultur",
  "Église / culture",
  "Kirkko / kulttuuri",
  "Kirke / kultur",
  "Kerk / cultuur",
  "教堂 / 文化"
 ],
 "Trail / route": [
  "Weg / Route",
  "Sentier / itinéraire",
  "Reitti",
  "Sti / rute",
  "Pad / route",
  "步道 / 路线"
 ],
 "Museum": [
  "Museum",
  "Musée",
  "Museo",
  "Museum",
  "Museum",
  "博物馆"
 ],
 "Restaurant / café": [
  "Restaurant / Café",
  "Restaurant / café",
  "Ravintola / kahvila",
  "Restaurant / kafé",
  "Restaurant / café",
  "餐厅 / 咖啡馆"
 ],
 "Service": [
  "Service",
  "Service",
  "Palvelu",
  "Service",
  "Service",
  "服务"
 ],
 "Toilet": [
  "Toilette",
  "Toilettes",
  "WC",
  "Toalett",
  "Toilet",
  "卫生间"
 ],
 "Attraction": [
  "Sehenswürdigkeit",
  "Attraction",
  "Nähtävyys",
  "Severdighet",
  "Bezienswaardigheid",
  "景点"
 ],
 "Camping site": [
  "Zeltplatz",
  "Emplacement de camping",
  "Telttapaikka",
  "Teltplass",
  "Kampeerplaats",
  "露营地"
 ],
 "Rental": [
  "Verleih",
  "Location",
  "Vuokraus",
  "Utleie",
  "Verhuur",
  "租赁"
 ],
 "Viewpoint": [
  "Aussichtspunkt",
  "Point de vue",
  "Näköalapaikka",
  "Utsiktspunkt",
  "Uitzichtpunt",
  "观景点"
 ],
 "Stop shelter": [
  "Haltestellenunterstand",
  "Abribus",
  "Pysäkkikatos",
  "Leskur ved holdeplass",
  "Haltewachthuisje",
  "车站避雨棚"
 ],
 "Rowboat": [
  "Ruderboot",
  "Barque",
  "Soutuvene",
  "Robåt",
  "Roeiboot",
  "划艇"
 ],
 "Island / nature site": [
  "Insel / Naturort",
  "Île / site naturel",
  "Saari / luontokohde",
  "Øy / natursted",
  "Eiland / natuurplek",
  "岛屿 / 自然地点"
 ],
 "Other": [
  "Sonstiges",
  "Autre",
  "Muu",
  "Annet",
  "Overig",
  "其他"
 ],
 "Weather shelter": [
  "Wetterschutz",
  "Abri contre les intempéries",
  "Sääsuoja",
  "Værly",
  "Schuilplek tegen weer",
  "防风雨棚"
 ],
 "Version": [
  "Version",
  "Version",
  "Versio",
  "Versjon",
  "Versie",
  "版本"
 ],
 "Release notes": [
  "Versionshinweise",
  "Notes de version",
  "Julkaisutiedot",
  "Versjonsnotater",
  "Versienotities",
  "版本说明"
 ],
 "From Wikipedia": [
  "Aus Wikipedia",
  "Extrait de Wikipédia",
  "Wikipediasta",
  "Fra Wikipedia",
  "Uit Wikipedia",
  "来自维基百科"
 ],
 "Read more": [
  "Weiterlesen",
  "Lire la suite",
  "Lue lisää",
  "Les mer",
  "Lees meer",
  "阅读全文"
 ],
 "Article text": [
  "Artikeltext",
  "Texte de l’article",
  "Artikkelin teksti",
  "Artikkeltekst",
  "Artikeltekst",
  "条目正文"
 ],
 "Source language": [
  "Quellsprache",
  "Langue de la source",
  "Lähteen kieli",
  "Kildespråk",
  "Brontaal",
  "来源语言"
 ],
 "Wikipedia contributors": [
  "Wikipedia-Mitwirkende",
  "Contributeurs de Wikipédia",
  "Wikipedian kirjoittajat",
  "Wikipedia-bidragsytere",
  "Wikipedia-bijdragers",
  "维基百科贡献者"
 ],
 "Wikipedia excerpt unavailable": [
  "Wikipedia-Auszug nicht verfügbar",
  "Extrait Wikipédia indisponible",
  "Wikipedia-ote ei saatavilla",
  "Wikipedia-utdrag utilgjengelig",
  "Wikipedia-fragment niet beschikbaar",
  "维基百科摘要不可用"
 ]
}
const POI_CATEGORIES={
 "Aktivitet": [
  "Activity",
  "Aktivitet"
 ],
 "Badplats": [
  "Swimming area",
  "Badplats"
 ],
 "beach": [
  "Swimming area",
  "Badplats"
 ],
 "Bastu": [
  "Sauna",
  "Bastu"
 ],
 "sauna": [
  "Sauna",
  "Bastu"
 ],
 "Boende": [
  "Accommodation",
  "Boende"
 ],
 "lodging": [
  "Accommodation",
  "Boende"
 ],
 "Butik övrig": [
  "Shop",
  "Butik"
 ],
 "Byggnad / plats": [
  "Building / site",
  "Byggnad / plats"
 ],
 "Dricksvatten": [
  "Water",
  "Dricksvatten"
 ],
 "water": [
  "Water",
  "Dricksvatten"
 ],
 "Dusch": [
  "Shower",
  "Dusch"
 ],
 "shower": [
  "Shower",
  "Dusch"
 ],
 "Fyr": [
  "Lighthouse",
  "Fyr"
 ],
 "lighthouse": [
  "Lighthouse",
  "Fyr"
 ],
 "Färjeläge": [
  "Ferry pier",
  "Färjeläge"
 ],
 "Grillplats": [
  "Firepit",
  "Grillplats"
 ],
 "firepit": [
  "Firepit",
  "Grillplats"
 ],
 "Hamn": [
  "Harbour",
  "Hamn"
 ],
 "harbour": [
  "Harbour",
  "Hamn"
 ],
 "Handla mat": [
  "Groceries",
  "Handla mat"
 ],
 "shop": [
  "Groceries",
  "Handla mat"
 ],
 "Hjärtstartare": [
  "Defibrillator",
  "Hjärtstartare"
 ],
 "Kyrka / kultur": [
  "Church / culture",
  "Kyrka / kultur"
 ],
 "Led / rutt": [
  "Trail / route",
  "Led / rutt"
 ],
 "Museum": [
  "Museum",
  "Museum"
 ],
 "Restaurang / café": [
  "Restaurant / café",
  "Restaurang / café"
 ],
 "food": [
  "Restaurant / café",
  "Restaurang / café"
 ],
 "Service": [
  "Service",
  "Service"
 ],
 "Toalett": [
  "Toilet",
  "Toalett"
 ],
 "toilet": [
  "Toilet",
  "Toalett"
 ],
 "Turism / sevärdhet": [
  "Attraction",
  "Sevärdhet"
 ],
 "attraction": [
  "Attraction",
  "Sevärdhet"
 ],
 "Tältplats": [
  "Camping site",
  "Tältplats"
 ],
 "Uthyrning": [
  "Rental",
  "Uthyrning"
 ],
 "rental": [
  "Rental",
  "Uthyrning"
 ],
 "Utsiktspunkt": [
  "Viewpoint",
  "Utsiktspunkt"
 ],
 "viewpoint": [
  "Viewpoint",
  "Utsiktspunkt"
 ],
 "Vindskydd": [
  "Shelter",
  "Vindskydd"
 ],
 "shelter": [
  "Shelter",
  "Vindskydd"
 ],
 "Väderskydd vid hållplats": [
  "Stop shelter",
  "Väderskydd vid hållplats"
 ],
 "rowboat": [
  "Rowboat",
  "Roddbåt"
 ],
 "Ö / naturplats": [
  "Island / nature site",
  "Ö / naturplats"
 ],
 "Övrigt": [
  "Other",
  "Övrigt"
 ],
 "Övrigt väderskydd": [
  "Weather shelter",
  "Övrigt väderskydd"
 ]
}
function validLanguage(v){
 const code=String(v||'').toLowerCase().split(/[-_]/)[0]
 return code==='nb'?'no':Object.hasOwn(LANGS,code)?code:'en'
}
function translate(a,b,language){
 if(language==='sv')return b??a
 const col=LOCALE_COLUMNS.indexOf(language)
 return col<0?a:LANG_TEXT[a]?.[col]??a
}
function categoryLabel(v){const pair=POI_CATEGORIES[v];return pair?T(...pair):v}
function languageSelect(){return '<select class="languageSelect" aria-label="'+esc(T('Language','Språk'))+'" title="'+esc(T('Language','Språk'))+'" onchange="language(this.value)">'+Object.entries(LANGS).map(([id,l])=>'<option value="'+id+'" lang="'+id+'"'+(id===lang?' selected':'')+'>'+l.name+'</option>').join('')+'</select>'}
const locale=()=>LANGS[lang].locale
const wikiLanguage=()=>LANGS[lang].wiki

