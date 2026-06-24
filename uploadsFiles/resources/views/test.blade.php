<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Upload</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <style>
        body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif;padding:24px}
        .card{max-width:560px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;padding:16px}
        .row{margin-bottom:12px}
        label{display:block;margin-bottom:6px;font-weight:600}
        input,button{padding:8px 10px}
        pre{background:#0b1021;color:#e5e7eb;padding:12px;border-radius:6px;overflow:auto}
    </style>
    <script>
        async function uploadViaAjax(e){
            e.preventDefault();
            const form = document.getElementById('upload-form');
            const output = document.getElementById('output');
            output.textContent = 'Envoi en cours...';

            const formData = new FormData();
            const title = document.getElementById('title').value || 'file';
            const path = document.getElementById('path').value || 'uploads';
            const fileInput = document.getElementById('file');
            const selected = fileInput.files[0];
            if(!selected){
                output.textContent = 'Veuillez sélectionner un fichier.';
                return;
            }

            // Selon le type, nommer le champ attendu par l'API
            const isImage = selected.type.startsWith('image/');
            const fieldName = isImage ? 'images' : 'file';
            formData.append(fieldName, selected);
            formData.append('title', title);
            formData.append('path', path);

            try{
                const res = await fetch('/api/uploadfile',{
                    method:'POST',
                    body: formData
                });
                const text = await res.text();
                try{
                    const json = JSON.parse(text);
                    output.textContent = JSON.stringify(json, null, 2);
                }catch(_){
                    output.textContent = text;
                }
            }catch(err){
                output.textContent = 'Erreur: ' + err.message;
            }
        }
    </script>
    </head>
<body>
    <div class="card">
        <h2>Test Upload (AJAX)</h2>
        <form id="upload-form" onsubmit="uploadViaAjax(event)">
            <div class="row">
                <label for="title">Titre (optionnel)</label>
                <input id="title" name="title" type="text" placeholder="mon_fichier">
            </div>
            <div class="row">
                <label for="path">Chemin (public) (optionnel)</label>
                <input id="path" name="path" type="text" placeholder="uploads">
            </div>
            <div class="row">
                <label for="file">Fichier (image ou PDF)</label>
                <input id="file" name="file" type="file" accept="image/*,.pdf,.doc,.docx">
            </div>
            <button type="submit">Envoyer</button>
        </form>
        <h3>Réponse</h3>
        <pre id="output"></pre>
    </div>
</body>
</html>


