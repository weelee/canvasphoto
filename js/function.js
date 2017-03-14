/* Go Go */

function updateDownload ()
{
  var canvas = document.getElementById ('canvas-img');
  var dataUrl = canvas.toDataURL ('image/jpeg');
  $('#save-img').attr ({ 'href':dataUrl, });
}
/* /updateDownload */

function setCanvasSize ()
{
  var width = $('.container-img').innerWidth ();
  // var height = width * 16 / 9;
  $('#canvas-img').attr ({
    'width': width,
    'height': width,
  });
}
/* setCanvasSize */

function clearCanvas ()
{
  var canvas = document.getElementById ('canvas-img');
  var context = canvas.getContext ('2d');
  context.clearRect (0, 0, canvas.width, canvas.height);
}
/* clearCanvas */


/* http://stackoverflow.com/questions/6198771/drawing-image-in-canvas-at-an-angle-without-rotating-the-canvas */
function canvasifyImage (image, framecanvas)
{
  var scale;

  var offx = 0;
  var offy = 0;
  var angle = 0;
  var imgrotate = parseInt ($('#uploaded-img').attr ('rotate'));

  var measure_end = Math.min (image.width, image.height);

  scale = framecanvas.height / measure_end;

  var imageCanvas = document.createElement ('canvas');
  imageCanvas.width = (imgrotate == 0 || imgrotate == 180) ? image.width * scale : image.height * scale;
  imageCanvas.height = (imgrotate == 0 || imgrotate == 180) ? image.height * scale : image.width * scale;
  var imageContext = imageCanvas.getContext ('2d');

  if (imgrotate !== 0)
  {
    imageContext.save ();
    imageContext.translate (imageCanvas.width / 2, imageCanvas.height / 2);
    imageContext.rotate (imgrotate * Math.PI / 180);

    if (imgrotate !== 180)
    {
      imageContext.translate (imageCanvas.height / -2, imageCanvas.width / -2);
      imageContext.drawImage (image, 0, 0, image.width, image.height, 0, 0, imageCanvas.height, imageCanvas.width);
    }
    else
    {
      imageContext.translate (imageCanvas.width / -2, imageCanvas.height / -2);
      imageContext.drawImage (image, 0, 0, image.width, image.height, 0, 0, imageCanvas.width, imageCanvas.height);
    }
    
    imageContext.restore ();
  }
  else
  {
    imageContext.drawImage (image, 0, 0, image.width, image.height, 0, 0, imageCanvas.width, imageCanvas.height);
  }

  var offscreenCanvas = document.createElement ('canvas');
  var offscreenCtx = offscreenCanvas.getContext ('2d');
  var size = Math.max (imageCanvas.width, imageCanvas.height);
  offscreenCanvas.width = size * 1.33333;
  offscreenCanvas.height = size * 1.33333;
  offscreenCtx.save ();
  offscreenCtx.translate (size * 1.33333 / 2 + offx, size * 1.33333 / 2 + offy);
  offscreenCtx.rotate (angle * Math.PI / 180);
  offscreenCtx.drawImage (imageCanvas, -(imageCanvas.width / 2), -(imageCanvas.height / 2));
  offscreenCtx.restore ();

  return offscreenCanvas;
}
/* /canvasifyImage */

function drawImageOnCanvas ()
{
  clearCanvas ();
  var canvas = document.getElementById ('canvas-img');
  var img = document.getElementById ('uploaded-img');
  var image = canvasifyImage (img, canvas);
  var context = canvas.getContext ('2d');
  context.save ();
  context.translate (canvas.width / 2, canvas.height / 2);
  ix = (image.width) / -2;
  iy = (image.width) / -2;
  context.drawImage (image, ix, iy);
  context.restore ();
  updateDownload ();
}
/* /drawImageOnCanvas */

function drawMaskOnCanvas ()
{
  var val = $('#mask-sel').attr ('sel');
  if (val != null)
  {
    var mask = document.getElementById (val);
    var canvas = document.getElementById ('canvas-img');
    var context = canvas.getContext ('2d');
    context.globalCompositeOperation = "multiply";
    if (mask.width == 0 || mask.height == 0)
    {
      alert ("PROBLEM: mask image not loaded");
    }
    else
    {
      context.drawImage (mask, 0, 0, mask.width, mask.height, 0, 0, canvas.width, canvas.height);
      updateDownload ();
    }
  }
}
/* /drawMaskOnCanvas */

function listen_mask_sel ()
{
  $('#mask-sel').find (".mask-item").each (function (index, item) {
    $(item).on ("click.selectMask", function (clickevent) {
      $('#mask-sel').attr ({
        'sel': $(item).attr ('data-val'),
      });
      drawImageOnCanvas ();
      drawMaskOnCanvas ();
    });
  });
}

/* http://stackoverflow.com/questions/7584794/accessing-jpeg-exif-rotation-data-in-javascript-on-the-client-side */
function getOrientation (file, callback) 
{
  var reader = new FileReader ();
  reader.onload = function (readevent) 
  {
    var view = new DataView (readevent.target.result);
    if (view.getUint16 (0, false) != 0xFFD8) { return callback(-2); }
    var length = view.byteLength, offset = 2;
    while (offset < length) 
    {
      var marker = view.getUint16(offset, false);
      offset += 2;
      if (marker == 0xFFE1) 
      {
        if (view.getUint32(offset += 2, false) != 0x45786966) { return callback (-1); }
        var little = view.getUint16 (offset += 6, false) == 0x4949;
        offset += view.getUint32 (offset + 4, little);
        var tags = view.getUint16 (offset, little);
        offset += 2;
        for (var i = 0; i < tags; i++)
        {
          if (view.getUint16 (offset + (i * 12), little) == 0x0112)
          {
            return callback(view.getUint16(offset + (i * 12) + 8, little));
          }
        }
      }
      else if ((marker & 0xFF00) != 0xFF00) { break; }
      else { offset += view.getUint16(offset, false); }
    }
    return callback (-1);
  };

  reader.readAsArrayBuffer (file);
}
/* /getOrientation */

function handleFileSelect (evt) {
  var files = evt.target.files;

  for (var i = 0, f; f = files[i]; i++) {
    // Only process image files.
    if (!f.type.match('image.*')) {
      alert ("Please select only images.");
      continue;
    }

    var reader = new FileReader ();

    reader.onload = (function (theFile) {
      return function (event) {
        // Render thumbnail.
        var img = document.getElementById ('uploaded-img');
        img.src = event.target.result;
        getOrientation (files[0], function (orientation) {
          $('#uploaded-img').attr ({ 'orientation': orientation, });
          switch (orientation)
          {
            case -1:
            case 1:
            default:
              $('#uploaded-img').attr ({ 'rotate': "0", });
              break;

            case 3:
              $('#uploaded-img').attr ({ 'rotate': "180", });
              break;

            case 6:
              $('#uploaded-img').attr ({ 'rotate': "90", });
              break;

            case 8:
              $('#uploaded-img').attr ({ 'rotate': "-90", });
              break;
          }
          $('#label-ori').html (orientation);
        });

        setTimeout (function () {
          drawImageOnCanvas ();
          $('.wrap_upload-img').addClass ("invisible");
        }, 333);
        // setCanvasSize ();
      };
    })(f);

    reader.readAsDataURL(f);
  }
}
/* /handleFileSelect */

document.getElementById ('input-file').addEventListener ('change', handleFileSelect, false);
listen_mask_sel ();
