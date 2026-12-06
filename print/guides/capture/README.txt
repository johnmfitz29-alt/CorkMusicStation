How the guide pictures are made

The pictures in ../img are real admin screens, taken from a copy of the admin area that runs on
this computer against a stand-in for GitHub (tests/fake-github.mjs). Nothing goes online.
The pictures used for posters, photos, presenters and links are examples, in samples/.

To take them again after the admin screens change (from the project folder):
  node print/guides/capture/shots.mjs poster     (also: photos, schedule, home, links, undo)
  node print/guides/build.mjs
  powershell -ExecutionPolicy Bypass -File print/make-pdfs.ps1

make-samples.mjs remakes the example pictures; make-icons.mjs remakes the two desktop icons in ../../icons.
They use Microsoft Edge with no window.
