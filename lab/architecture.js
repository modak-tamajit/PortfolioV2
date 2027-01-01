(() => {
  'use strict';
  const models = {
    nexux: {
      title:'N.E.X.U.X',
      points:[[15,50],[49,50],[84,24],[84,76]],
      edges:[[0,1],[1,2],[1,3]],
      nodes:[
        ['Player','Start a timed round in the TypeScript client.','Send the request to Express. If the link drops, ask for the saved state.','I worked on the concept, initial build and interface.','A missing reply leaves the start time unknown to the player.'],
        ['Express','Receive a start request or a request to recover progress.','Check the saved record. Return the authoritative deadline and notify the organiser.','The project’s service owns reconciliation.','Starting again after a lost response would give the player extra time.'],
        ['SQLite','Receive a server-side write for this team and round.','Keep one committed start time and the corresponding progress for subsequent reads.','The game’s storage layer owns the record.','Losing this record would make recovery from a missed reply impossible.'],
        ['Organiser','Subscribe to server-sent events from Express.','Display updates for the current round in the organiser view.','The project’s organiser client consumes the event stream.','A disconnected view can show stale progress until it synchronises again.']
      ]
    },
    echonav:{
      title:'EchoNav',
      points:[[11,50],[37,50],[63,50],[89,50]],
      edges:[[0,1],[1,2],[2,3]],
      nodes:[
        ['CameraX','Receive a stream of Android camera frames.','Give the latest available frame to the local detector.','I worked on the Android implementation and service.','A queue of old frames would delay feedback.'],
        ['Detector','Analyse a frame on the device.','Pass labels and boxes to the feedback path. Box size approximates proximity.','I revised the detector in the shared project.','A large box cannot tell us the exact physical distance.'],
        ['Filter','Check the latest label against recent announcements.','Suppress repeated labels for three seconds before comparing proximity.','The Android project defines the feedback policy.','A test expects an earlier warning when the category changes.'],
        ['Cue','Receive a filtered candidate and current feedback mode.','Send a speech or vibration cue when appropriate.','The shared Android app controls the output.','Frequency and usability still need evaluation with people on real devices.']
      ]
    },
    extracta:{
      title:'Extracta',
      points:[[15,50],[50,24],[50,76],[85,50]],
      edges:[[0,1],[0,2],[1,3],[2,3]],
      nodes:[
        ['Image','Select a screenshot in the iOS app.','Pass the same image to OCR and classification concurrently.','I worked on the interface and analysis services.','The full Photos import path needs a device check.'],
        ['Vision OCR','Read the screenshot locally with English text recognition.','Return recognised text and a confidence score worth 70% of the combined result.','I implemented the OCR service.','Poor recognition can obscure dates or instructions.'],
        ['Classifier','Process the same image in parallel.','Return a category and the remaining 30% of the weighted score.','I worked on the analysis service that combines these results.','The General category sends the result for review.'],
        ['Decision','Combine OCR and category scores. Flag anything below 0.72 or in General for review.','At 0.78 or higher, suggest a task only for an eligible category with a date or action.','I implemented task generation and updated the interface.','A saved screenshot can be useful even if the app cannot infer an action.']
      ]
    }
  };
  const fields = ['Input','Output','Responsibility','Failure or limit'];
  function connected(model,index) {
    return model.edges.filter(edge => edge.includes(index)).map(([a,b]) => a===index ? b : a);
  }
  function trace([x,y],[xx,yy],portrait) {
    const mid = (x + xx) / 2;
    return portrait ? 'M'+y+' '+x+' C'+y+' '+mid+' '+yy+' '+mid+' '+yy+' '+xx
      : 'M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+yy+' '+xx+' '+yy;
  }
  function mount({host,log,link,signal,project}) {
    host.innerHTML = `
      <div class="lab-choices" role="group" aria-label="Project architecture">
        ${Object.entries(models).map(([id,m]) => '<button type="button" data-map="' + id + '">' + m.title + '</button>').join('')}
      </div>
      <div class="lab-map" role="group" aria-label="Select a component to trace"></div>
      <div class="lab-facts" role="status" aria-atomic="true"><h4></h4><ol></ol></div>`;
    const charts = host.querySelectorAll('[data-map]');
    const map = host.querySelector('.lab-map');
    const list = host.querySelector('ol');
    let current;
    function highlight(index) {
      const adjacent = connected(current,index);
      map.querySelectorAll('path').forEach(path => {
        path.classList.toggle('lab-connected', current.edges[Number(path.dataset.edge)].includes(index));
      });
      map.querySelectorAll('button').forEach((b,i) => {
        b.setAttribute('aria-pressed',String(index===i));
        b.classList.toggle('lab-connected',adjacent.includes(i));
      });
      const [name,...values] = current.nodes[index];
      const others = adjacent.map(i => current.nodes[i][0]).join(', ');
      host.querySelector('h4').textContent = name + ' ↔ ' + others;
      list.replaceChildren();
      values.forEach((copy,i) => {
        const li = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = fields[i];
        li.append(label,copy);
        list.append(li);
      });
      log(current.title + ' · ' + name + ' connects to ' + others + '. ' + values.join(' '));
    }
    function choose(id) {
      current = models[id];
      link(id,current.title+' case study');
      for (const b of charts) b.setAttribute('aria-pressed',String(b.dataset.map===id));
      const {nodes,points,edges} = current;
      map.innerHTML = [false,true].map(portrait =>
        '<svg class="lab-route-' + (portrait?'tall':'wide') + '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        edges.map(([a,b],i)=>'<path data-edge="' + i + '" d="' + trace(points[a],points[b],portrait) + '"/>').join('') + '</svg>'
      ).join('') + nodes.map(([label],i) =>
        '<button type="button" data-node="' + i + '" style="--x:' + points[i][0] + '%;--y:' + points[i][1] + '%"><span>0' + (i+1) + '</span>' + label + '</button>'
      ).join('');
      highlight(0);
    }
    for (const b of charts) b.addEventListener('click',() => choose(b.dataset.map),{signal});
    map.addEventListener('click', e => {
      const button = e.target.closest('button[data-node]');
      if (button) highlight(Number(button.dataset.node));
    }, {signal});
    choose(Object.hasOwn(models,project)?project:'nexux');
    return () => {current = null};
  }
  window.firstPCLab.architecture = {title:'Architecture explorer', mount, models, connected};
})();
