/* Go Go */

function updateDownload ()
{
  var canvas = document.getElementById ('canvas-img');
  var dataUrl = canvas.toDataURL ('image/jpeg');
  $('#save-img').attr ({ 'href':dataUrl, });
}
/* /updateDownload */

/* deprecated */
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

function setCanvasContainerSize ()
{
  var width = $('.container-img').innerWidth ();
  // var height = width * 16 / 9;
  $('.container-img').css ({
    'height': width,
  });
}
/* setCanvasContainerSize */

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
  var offx = 0;
  var offy = 0;
  var angle = 0;
  var imgrotate = parseInt ($('#uploaded-img').attr ('rotate'));

  var measure_end = Math.min (image.width, image.height);
  var scale = framecanvas.height / measure_end;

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
  if ($('#uploaded-img').attr ('dirty') !== "1") { return; }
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
  if ($('#uploaded-img').attr ('dirty') !== "1") { return; }
  var val = $('#mask-sel').attr ('sel');
  var art = document.getElementById (val);
  if (art != undefined)
  {
    var art = document.getElementById (val);
    var canvas = document.getElementById ('canvas-img');
    var context = canvas.getContext ('2d');
    context.save ();
    context.globalCompositeOperation = "multiply";
    if (art.width == 0 || art.height == 0)
    {
      alert ("PROBLEM: mask image not loaded");
    }
    else
    {
      context.drawImage (art, 0, 0, art.width, art.height, 0, 0, canvas.width, canvas.height);
      updateDownload ();
    }
    context.restore ();
  }
}
/* /drawMaskOnCanvas */

function drawTrademarkOnCanvas ()
{
  if ($('#uploaded-img').attr ('dirty') !== "1") { return; }
  var val = 'logo_tm';
  var margin = 30;
  var scale = 0.5;

  if (val != null)
  {
    var art = document.getElementById (val);
    var canvas = document.getElementById ('canvas-img');
    var context = canvas.getContext ('2d');
    context.save ();
    context.translate (canvas.width - (art.width * scale) - margin, canvas.height - (art.height * scale) - margin);
    if (art.width == 0 || art.height == 0)
    {
      alert ("PROBLEM: trademark image not loaded");
    }
    else
    {
      context.drawImage (art, 0, 0, art.width, art.height, 0, 0, art.width * scale, art.height * scale);
      updateDownload ();
    }
    context.restore ();
  }
}
/* /drawTrademarkOnCanvas */

function mask_btn_update (clicked)
{
  $('#mask-sel').find (".mask-item").each (function (index, item) {
    if ($(item).is (clicked))
    {
      $(item).find ('.normal').addClass ("hide");
      $(item).find ('.glow').removeClass ("hide");
    }
    else
    {
      $(item).find ('.glow').addClass ("hide");
      $(item).find ('.normal').removeClass ("hide");
    }
  });
}
/* /mask_btn_update */

function listen_save_click ()
{
  $('#save-img').on ("click.saveClick", function (clickevent) {
    drawTrademarkOnCanvas ();
  });
}
/* /listen_save_click */

function listen_mask_sel ()
{
  $('#mask-sel').find (".mask-item").each (function (index, item) {
    $(item).on ("click.selectMask", function (clickevent) {
      $('#mask-sel').attr ({
        'sel': $(item).attr ('data-sel'),
        'bolt': $(item).attr ('data-bolt'),
        'hex': $(item).attr ('data-hex'),
      });
      mask_btn_update (item);
      drawImageOnCanvas ();
      drawMaskOnCanvas ();
    });
  });
}
/* /listen_mask_sel */

function writeTextOnCanvas (text)
{
  if ($('#uploaded-img').attr ('dirty') !== "1") { return; }
  
  var margin = 30;
  var fontsize = 48;

  var canvas = document.getElementById ('canvas-img');
  var context = canvas.getContext ('2d');
  var textbreak = text.split ('');

  var val = $('#mask-sel').attr ('bolt');
  var art = document.getElementById (val);
  if (art != undefined)
  {
    if (art.width == 0 || art.height == 0)
    {
      alert ("PROBLEM: mask image not loaded");
    }
  }
  else
  {
    art.width = 0;
    art.height = 0;
  }

  var offscreenCanvas = document.createElement ('canvas');
  var offscreenCtx = offscreenCanvas.getContext ('2d');
  offscreenCanvas.width = fontsize + (margin * 2);
  offscreenCanvas.height = art.height + ((textbreak.length + 2) * fontsize * 1.5);
  offscreenCtx.font = fontsize + "px rexlia";
  offscreenCtx.textAlign = "center";
  offscreenCtx.fillStyle = $('#mask-sel').attr ('hex');

  if (art != undefined)
  {
    offscreenCtx.drawImage (art, 0, 0, art.width, art.height, (offscreenCanvas.width - art.width) / 2, 0, art.width, art.height);
  }

  for (var i = 0; i < textbreak.length; i++)
  {
    offscreenCtx.fillText (textbreak[i].toUpperCase (), offscreenCanvas.width / 2, (i + 2) * fontsize * 1.75);
  }

  clearCanvas ();
  drawImageOnCanvas ();
  drawMaskOnCanvas ();
  context.drawImage (offscreenCanvas, 0, 0, offscreenCanvas.width, offscreenCanvas.height, margin, (canvas.height - offscreenCanvas.height) / 2 + margin / 2, offscreenCanvas.width, offscreenCanvas.height);
}
/* /writeTextOnCanvas */

function listen_name_input ()
{
  var delay = 499;
  var input = $('#input-name');
  $(input).on ("change.changeName keyup.changeName", function () {
    if (window.inputTimeout !== undefined) { clearTimeout (window.inputTimeout); }
    window.inputTimeout = setTimeout (function () {
      var inputval = $(input).attr ('entered');
      if (inputval !== $(input).val () && $('#mask-sel').attr ('hex') !== "")
      {
        $(input).attr ({ 'entered': $(input).val (), });
        writeTextOnCanvas ($(input).val ());
      }
    }, delay);
  });
}
/* /listen_name_input */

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
  var delay = 333;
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
          $('#uploaded-img').attr ({ 'dirty': "1", });
          drawImageOnCanvas ();
          $('.wrap_upload-img').addClass ("invisible");
        }, delay);
        // setCanvasSize ();
      };
    })(f);

    reader.readAsDataURL(f);
  }
}
/* /handleFileSelect */

$(window).on ("resize.setCanvasContainerSize", function () {
  if (window.resizeTimeout !== undefined) { clearTimeout (window.resizeTimeout); }
  window.resizeTimeout = setTimeout (function () {
    setCanvasContainerSize ();
  }, 99);
});

$(document).ready (function () {
  document.getElementById ('input-file').addEventListener ('change', handleFileSelect, false);
  listen_mask_sel ();
  listen_name_input ();
  listen_save_click ();
  setCanvasContainerSize ();
});
