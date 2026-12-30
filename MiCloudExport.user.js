// ==UserScript==
// @name         Export messages and call history from Mi Cloud
// @version      0.2
// @description  Grab and export messages and call history from open window of Mi Cloud website. If this script is enabled, an "Export now" button appears on top of Messages/Call History window. To export, you must scroll through all conversations (including phone call history) you want to export, and after that, click "Export now". It will generate a JSON file with all data appeared on screen while you've been scrolling through them.
// @author       makise_homura
// @license      MIT
// @grant        none
// @match        https://us.i.mi.com/sms/*
// @downloadURL  https://github.com/makise-homura/MiCloudExport.user.js/raw/refs/heads/master/MiCloudExport.user.js
// @updateURL    https://github.com/makise-homura/MiCloudExport.user.js/raw/refs/heads/master/MiCloudExport.user.js
// ==/UserScript==

'use strict';

(function(fn)
{
    var script = document.createElement('script');
    script.setAttribute('type', 'text/javascript');
    script.textContent = '(' + fn + ')();';
    document.body.appendChild(script);
})(function startIt()
{
    function doIt()
    {
        // Set to (()=>{}) to disable printing
        debugPrintWarning = console.log;
        debugPrintInfo = console.log;

        function subFind(e, cl, t = 'div')
        {
          f = e.querySelector(t + '[class^="' + cl + '-"]');
          if (f) return f;
          debugPrintWarning('Not found ' + cl + ' in:');
          debugPrintWarning(e);
        }

        function subFindAll(e, cl, t = 'div')
        {
          return e.querySelectorAll(t + '[class^="' + cl + '-"]');
        }

        items = {};
        contentArea = subFind(document,'content');

        function processMessages()
        {
            titleContainer = subFind(document,'title-container');
            if(!titleContainer) return; // This check may fire during page update
            contactContainer = subFind(titleContainer, 'contact-container');
            if(!contactContainer)
            {
                // Phone call history
                subFindAll(contentArea, 'date-container').forEach((msgDiv) =>
                {
                    date = subFind(msgDiv, 'date').textContent;
                    currentContact = subFind(msgDiv, 'contact').querySelector('span').textContent;
                    id = subFind(msgDiv, 'phoneCall').id;
                    message = subFind(msgDiv, 'bottom-text').textContent;
                    items[id] = {date: date, name: currentContact, text: message};
                    console.log(items[id]);
                });
            }
            else
            {
                // Messages
                currentContact = subFind(contactContainer, 'contact').textContent;
                subFindAll(contentArea, 'message-container').forEach((msgDiv) =>
                {
                    date = subFind(msgDiv, 'date').textContent;
                    messageDiv = subFind(msgDiv, 'receive');
                    if(messageDiv == null) {console.log('Error:');console.log(msgDiv);}
                    id = messageDiv.id;
                    message = messageDiv.textContent;
                    if (!items.hasOwnProperty(id))
                    {
                        items[id] = {date: date, name: currentContact, text: message};
                        console.log(items[id]);
                    }
                });
            }
        }

        function saveMessages(content, fileName, contentType)
        {
            a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([JSON.stringify(items)], {type: 'application/json'}));
            a.download = 'messages.json';
            a.click();
        }

        button = document.createElement("button");
        button.style.position = 'fixed';
        button.style.position = 'absolute';
        button.style.top = '5px';
        button.style.left = '5px';
        button.textContent = "Export now";
        button.style.padding = 'revert';
        button.style.border = 'revert';
        button.addEventListener('click', saveMessages);
        document.body.appendChild(button);

        (new MutationObserver(processMessages)).observe(contentArea, {childList: true, attributes: true, attributeOldValue: true, subtree: true});
    }

    document.querySelector('div[class^="content-"]') ? doIt() : window.setTimeout(startIt, 100);
});
